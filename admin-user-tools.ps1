<#
.SYNOPSIS
Interactive production admin tools for user lookup, related-record deletion, password reset, and premium grants.

.DESCRIPTION
Requires kubectl access to the configured production AKS cluster. Database credentials are
read inside the backend pod and are never printed. Destructive and subscription changes
require explicit typed confirmation. Password reset uses the account's email OTP.

.NOTES
Run from PowerShell: .\scripts\admin-user-tools.ps1

az login
az aks get-credentials --resource-group hype-rg --name hype-aks-cluster
.\scripts\admin-user-tools.ps1
#>

[CmdletBinding()]
param(
  [string]$ClusterContext = "hype-aks-cluster",
  [string]$Namespace = "hype-prod",
  [string]$ApiBaseUrl = "https://api.hypegenieai.com/api"
)

$ErrorActionPreference = "Stop"

function Write-Step([string]$Message) {
  Write-Host "[STEP] $Message" -ForegroundColor Cyan
}

function Write-Ok([string]$Message) {
  Write-Host "[OK] $Message" -ForegroundColor Green
}

function Write-Warn([string]$Message) {
  Write-Host "[WARN] $Message" -ForegroundColor Yellow
}

function Get-BackendPod {
  $context = (& kubectl config current-context 2>$null)
  if ($LASTEXITCODE -ne 0 -or $context -ne $ClusterContext) {
    throw "Kubernetes context must be '$ClusterContext'. Current context: '$context'."
  }

  $podResponse = & kubectl get pods -n $Namespace -l app=hype-backend -o json
  if ($LASTEXITCODE -ne 0) {
    throw "Unable to list backend pods in namespace '$Namespace'."
  }

  $pods = ($podResponse | ConvertFrom-Json).items
  $pod = $pods | Where-Object {
    $_.status.phase -eq "Running" -and
    $_.status.containerStatuses -and
    $_.status.containerStatuses[0].ready
  } | Select-Object -First 1

  if (-not $pod) {
    throw "No ready backend pod found in namespace '$Namespace'."
  }

  return [string]$pod.metadata.name
}

function Invoke-BackendDatabase {
  param(
    [Parameter(Mandatory = $true)][ValidateSet("list", "lookup", "preview-delete", "delete", "premium")]
    [string]$Operation,
    [Parameter(Mandatory = $true)][object]$Payload
  )

  $pod = Get-BackendPod
  $payloadJson = ConvertTo-Json -InputObject $Payload -Depth 10 -Compress
  $payloadBase64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($payloadJson))
  $program = @'
import mongoose from 'mongoose';
import neo4j from 'neo4j-driver';
import User from './dist/models/User.js';
import Order from './dist/models/Order.js';
import GroupChatGroup from './dist/models/GroupChatGroup.js';
import GroupChatMessage from './dist/models/GroupChatMessage.js';
import { decryptMessage, isEncrypted } from './dist/utils/encryption.js';
const input = JSON.parse(Buffer.from('__PAYLOAD__', 'base64').toString('utf8'));
const operation = '__OPERATION__';
const deleteReferenceFields = [
  'personID', 'userID', 'ownerPersonID', 'fromPersonID', 'toPersonID',
  'sourcePersonID', 'targetPersonID', 'requesterPersonID', 'recipientPersonID',
  'senderPersonID', 'receiverPersonID', 'createdByPersonID', 'adminPersonID',
  'profilePersonID', 'subjectPersonID', 'assignedToPersonID', 'mentorPersonID',
  'menteePersonID', 'payerPersonID', 'posterPersonID', 'providerPersonID',
  'clientPersonID', 'freelancerPersonID', 'sellerPersonID', 'submittedByPersonID',
  'requesterUserId', 'providerUserId', 'userId'
];
const arrayReferenceFields = ['memberPersonIDs', 'personIDs', 'submittedPersonIDs', 'unlockedByUserIds'];
const nestedArrayReferenceFields = [
  { array: 'members', path: 'members.personID' },
  { array: 'joinRequests', path: 'joinRequests.personID' },
  { array: 'participants', path: 'participants.personID' }
];
const nestedSlotReferenceFields = [
  { array: 'availableSlots', path: 'availableSlots.bookedByPersonID' }
];
const metadataReferenceFields = ['reviewedByPersonID', 'lastVotedPersonID', 'updatedByPersonID'];
const actorReferenceFields = ['actor.personID'];
const allReferenceFields = [
  ...deleteReferenceFields,
  ...arrayReferenceFields,
  ...nestedArrayReferenceFields.map((entry) => entry.path),
  ...nestedSlotReferenceFields.map((entry) => entry.path),
  ...metadataReferenceFields,
  ...actorReferenceFields
];
let driver;
let session;
const fail = (message) => { throw new Error(message); };
const countAsNumber = (value) => {
  const count = typeof value === 'number'
    ? value
    : value && typeof value.toNumber === 'function'
      ? value.toNumber()
      : NaN;
  if (!Number.isSafeInteger(count) || count < 0) {
    fail('Neo4j returned an invalid count.');
  }
  return count;
};
const getReferenceQuery = (ids, fields) => ({
  $or: fields.map((field) => ({ [field]: { $in: ids } }))
});
const getMongoReferenceCounts = async (ids, fields = allReferenceFields) => {
  const collections = await mongoose.connection.db.listCollections({ type: 'collection' }, { nameOnly: true }).toArray();
  const counts = [];
  for (const collection of collections) {
    if (collection.name === User.collection.collectionName) continue;
    const count = await mongoose.connection.db.collection(collection.name).countDocuments(getReferenceQuery(ids, fields));
    if (count > 0) counts.push({ collection: collection.name, count });
  }
  return counts;
};
const normalizePhone = (value) => String(value || '').replace(/\D/g, '');
const getRelatedOrderIDs = async (users) => {
  const targets = new Set(users.map((user) => normalizePhone(user.phone)).filter((phone) => phone.length >= 7 && phone.length <= 15));
  if (targets.size === 0) return [];

  const accounts = await User.find({ phone: { $exists: true, $ne: null } }).select({ personID: 1, phone: 1 }).lean();
  const ownersByPhone = new Map();
  for (const account of accounts) {
    const phone = normalizePhone(account.phone);
    if (!targets.has(phone)) continue;
    if (!ownersByPhone.has(phone)) ownersByPhone.set(phone, new Set());
    ownersByPhone.get(phone).add(account.personID);
  }
  for (const phone of targets) {
    const owners = ownersByPhone.get(phone);
    if (owners && (owners.size !== 1 || !users.some((user) => user.personID === [...owners][0]))) {
      fail('A target phone number is shared by multiple accounts; phone-matched orders cannot be safely attributed.');
    }
  }

  const orderIDs = [];
  const cursor = Order.collection.find(
    { customerPhone: { $type: 'string' } },
    { projection: { customerPhone: 1 } }
  );
  for await (const order of cursor) {
    const storedPhone = order.customerPhone;
    const phone = typeof storedPhone === 'string' && isEncrypted(storedPhone)
      ? normalizePhone(decryptMessage(storedPhone))
      : normalizePhone(storedPhone);
    if (targets.has(phone)) orderIDs.push(order._id);
  }
  return orderIDs;
};
const getDeletePlan = async (ids, users) => {
  const mongoReferences = await getMongoReferenceCounts(ids, deleteReferenceFields);
  const mongoArrayReferences = await getMongoReferenceCounts(ids, [
    ...arrayReferenceFields,
    ...nestedArrayReferenceFields.map((entry) => entry.path),
    ...nestedSlotReferenceFields.map((entry) => entry.path)
  ]);
  const metadataReferences = await getMongoReferenceCounts(ids, metadataReferenceFields);
  const actorReferences = await getMongoReferenceCounts(ids, actorReferenceFields);
  const groupIDs = (await GroupChatGroup.find({ createdByPersonID: { $in: ids } })
    .select({ groupID: 1 })
    .lean()).map((group) => group.groupID);
  const groupMessages = groupIDs.length
    ? await GroupChatMessage.countDocuments({ groupID: { $in: groupIDs } })
    : 0;
  const orderIDs = await getRelatedOrderIDs(users);
  return {
    mongoReferences,
    mongoArrayReferences,
    metadataReferences,
    actorReferences,
    groupIDs,
    groupMessages,
    orderIDs
  };
};
const getGraphTargets = async (ids) => {
  const result = await session.run(
    'MATCH (p:Person) WHERE p.personID IN $ids RETURN p.personID AS personID, p.firstName AS firstName, p.lastName AS lastName, p.role AS role',
    { ids }
  );
  return result.records.map((record) => ({
    personID: record.get('personID'),
    firstName: record.get('firstName'),
    lastName: record.get('lastName'),
    role: record.get('role')
  }));
};
try {
  if (!process.env.MONGODB_URI) fail('MONGODB_URI is not configured in the backend.');
  await mongoose.connect(process.env.MONGODB_URI);

  if (operation === 'lookup') {
    const email = String(input.email || '').trim().toLowerCase();
    const user = await User.findOne({ email }).select({
      personID: 1, firstName: 1, lastName: 1, email: 1, role: 1,
      subscriptionStatus: 1, subscriptionPlan: 1, subscriptionValidUntil: 1
    }).lean();
    console.log(JSON.stringify({ user }));
  } else if (operation === 'premium') {
    const personID = String(input.personID || '').trim();
    const durationDays = Number(input.durationDays);
    if (!personID || !Number.isInteger(durationDays) || durationDays < 1 || durationDays > 3650) {
      fail('A valid personID and premium duration (1-3650 days) are required.');
    }
    const user = await User.findOne({ personID }).select({ personID: 1, firstName: 1, lastName: 1, role: 1 }).lean();
    if (!user) fail('User not found.');
    if (user.role !== 'standard_user') fail('Premium grants are only for standard users.');
    const startedAt = new Date();
    const validUntil = new Date(startedAt.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const plan = `admin_grant_${durationDays}d`;
    const update = await User.updateOne(
      { personID, role: 'standard_user' },
      {
        $set: {
          subscriptionStatus: 'active',
          subscriptionPlan: plan,
          subscriptionStartedAt: startedAt,
          subscriptionValidUntil: validUntil
        }
      }
    );
    if (update.modifiedCount !== 1) fail('Premium grant was not applied.');
    const verify = await User.findOne({ personID }).select({
      personID: 1, firstName: 1, lastName: 1, role: 1,
      subscriptionStatus: 1, subscriptionPlan: 1, subscriptionValidUntil: 1
    }).lean();
    console.log(JSON.stringify({ user: verify }));
  } else if (operation === 'list') {
    const users = await User.find({})
      .select({ personID: 1, firstName: 1, lastName: 1, email: 1, phone: 1, role: 1, subscriptionStatus: 1, subscriptionValidUntil: 1 })
      .lean();
    if (!process.env.NEO4J_URI || !process.env.NEO4J_USER || !process.env.NEO4J_PASSWORD) {
      fail('Neo4j connection settings are not configured in the backend.');
    }
    driver = neo4j.driver(process.env.NEO4J_URI, neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD));
    session = driver.session();
    const graphResult = await session.run(
      'MATCH (p:Person) RETURN p.personID AS personID'
    );
    const graphUsers = graphResult.records.map((record) => ({
      personID: record.get('personID')
    }));
    console.log(JSON.stringify({ mongoUsers: users, neo4jUsers: graphUsers }));
  } else if (operation === 'preview-delete' || operation === 'delete') {
    const ids = [...new Set((input.personIDs || []).map((id) => String(id || '').trim()).filter(Boolean))];
    if (ids.length === 0 || ids.some((id) => !id.startsWith('person-'))) fail('Provide exact personID values.');
    const users = await User.find({ personID: { $in: ids } })
      .select({ personID: 1, firstName: 1, lastName: 1, role: 1, email: 1, phone: 1 })
      .lean();
    if (users.length !== ids.length) fail('Safety check failed: every requested ID must match exactly one MongoDB user.');
    if (users.some((user) => user.role === 'system_admin')) fail('Deletion of system-admin accounts is blocked by this tool.');

    if (!process.env.NEO4J_URI || !process.env.NEO4J_USER || !process.env.NEO4J_PASSWORD) {
      fail('Neo4j connection settings are not configured in the backend.');
    }
    driver = neo4j.driver(process.env.NEO4J_URI, neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD));
    session = driver.session();
    const graphUsers = await getGraphTargets(ids);
    if (graphUsers.some((user) => user.role === 'system_admin')) {
      fail('Deletion of Neo4j system-admin profiles is blocked by this tool.');
    }
    const directGraphRefs = await session.run(
      'MATCH (n) WHERE any(key IN keys(n) WHERE n[key] IN $ids) RETURN labels(n) AS labels, count(n) AS count',
      { ids }
    );
    const connectionRefs = await session.run(
      `MATCH (n)
       WHERE (n:ConnectionRequest AND (n.fromPersonID IN $ids OR n.toPersonID IN $ids))
          OR (n:SocialConnection AND (n.personID IN $ids OR n.sourcePersonID IN $ids OR n.fromPersonID IN $ids OR n.toPersonID IN $ids))
       RETURN labels(n) AS labels, count(n) AS count`,
      { ids }
    );
    const plan = await getDeletePlan(ids, users);
    if (operation === 'preview-delete') {
      console.log(JSON.stringify({
        users,
        graphUsers,
        mongoReferences: plan.mongoReferences,
        mongoArrayReferences: plan.mongoArrayReferences,
        metadataReferences: plan.metadataReferences,
        actorReferences: plan.actorReferences,
        phoneMatchedOrders: plan.orderIDs.length,
        ownedGroups: plan.groupIDs.length,
        groupMessages: plan.groupMessages,
        graphNodesWithMatchingIDs: directGraphRefs.records.map((record) => ({
          labels: record.get('labels'),
          count: countAsNumber(record.get('count'))
        })),
        graphConnectionRecords: connectionRefs.records.map((record) => ({
          labels: record.get('labels'),
          count: countAsNumber(record.get('count'))
        }))
      }));
    } else {
      const deletedMongo = [];
      for (const collection of plan.mongoReferences) {
        const result = await mongoose.connection.db.collection(collection.collection)
          .deleteMany(getReferenceQuery(ids, deleteReferenceFields));
        if (result.deletedCount > 0) deletedMongo.push({ collection: collection.collection, count: result.deletedCount });
      }
      const updatedMongo = [];
      for (const collection of plan.mongoArrayReferences) {
        const nativeCollection = mongoose.connection.db.collection(collection.collection);
        let modifiedCount = 0;
        for (const field of arrayReferenceFields) {
          const result = await nativeCollection.updateMany(
            { [field]: { $in: ids } },
            { $pull: { [field]: { $in: ids } } }
          );
          modifiedCount += result.modifiedCount;
        }
        for (const { array, path } of nestedArrayReferenceFields) {
          const result = await nativeCollection.updateMany(
            { [path]: { $in: ids } },
            { $pull: { [array]: { personID: { $in: ids } } } }
          );
          modifiedCount += result.modifiedCount;
        }
        for (const { array, path } of nestedSlotReferenceFields) {
          const result = await nativeCollection.updateMany(
            { [path]: { $in: ids } },
            {
              $set: {
                [`${array}.$[slot].isBooked`]: false,
                [`${array}.$[slot].bookedAt`]: null
              },
              $unset: { [`${array}.$[slot].bookedByPersonID`]: '' }
            },
            { arrayFilters: [{ 'slot.bookedByPersonID': { $in: ids } }] }
          );
          modifiedCount += result.modifiedCount;
        }
        if (modifiedCount > 0) updatedMongo.push({ collection: collection.collection, modifiedCount });
      }
      const clearedMetadata = [];
      for (const collection of [...plan.metadataReferences, ...plan.actorReferences]) {
        const nativeCollection = mongoose.connection.db.collection(collection.collection);
        let modifiedCount = 0;
        const clearValuesByField = {
          reviewedByPersonID: ids,
          lastVotedPersonID: ids,
          updatedByPersonID: ids,
          'actor.personID': ids
        };
        for (const [field, values] of Object.entries(clearValuesByField)) {
          if (values.length === 0) continue;
          const result = await nativeCollection.updateMany(
            { [field]: { $in: values } },
            field === 'actor.personID'
              ? { $unset: {
                  'actor.personID': '',
                  'actor.email': '',
                  'actor.phone': '',
                  'actor.firstName': '',
                  'actor.lastName': '',
                  'actor.role': ''
                } }
              : { $unset: { [field]: '' } }
          );
          modifiedCount += result.modifiedCount;
        }
        if (modifiedCount > 0) clearedMetadata.push({ collection: collection.collection, modifiedCount });
      }
      if (plan.groupIDs.length > 0) {
        const groupMessageDelete = await GroupChatMessage.deleteMany({ groupID: { $in: plan.groupIDs } });
        if (groupMessageDelete.deletedCount > 0) {
          deletedMongo.push({ collection: GroupChatMessage.collection.collectionName, count: groupMessageDelete.deletedCount });
        }
      }
      if (plan.orderIDs.length > 0) {
        const orderDelete = await Order.collection.deleteMany({ _id: { $in: plan.orderIDs } });
        if (orderDelete.deletedCount > 0) {
          deletedMongo.push({ collection: Order.collection.collectionName, count: orderDelete.deletedCount });
        }
      }
      await session.executeWrite((tx) => tx.run(
        `MATCH (n)
         WHERE any(key IN keys(n) WHERE n[key] IN $ids)
            OR (n:ConnectionRequest AND (n.fromPersonID IN $ids OR n.toPersonID IN $ids))
            OR (n:SocialConnection AND (n.personID IN $ids OR n.sourcePersonID IN $ids OR n.fromPersonID IN $ids OR n.toPersonID IN $ids))
         DETACH DELETE n`,
        { ids }
      ));
      const deletedUsers = await User.deleteMany({ personID: { $in: ids } });
      if (deletedUsers.deletedCount !== ids.length) fail('User deletion count did not match the requested account count.');
      const remainingMongo = await getMongoReferenceCounts(ids);
      const remainingActorReferences = await getMongoReferenceCounts(ids, actorReferenceFields);
      const remainingGraph = await session.run(
        `MATCH (n)
         WHERE any(key IN keys(n) WHERE n[key] IN $ids)
            OR (n:ConnectionRequest AND (n.fromPersonID IN $ids OR n.toPersonID IN $ids))
            OR (n:SocialConnection AND (n.personID IN $ids OR n.sourcePersonID IN $ids OR n.fromPersonID IN $ids OR n.toPersonID IN $ids))
         RETURN count(n) AS count`,
        { ids }
      );
      const remainingUsers = await User.countDocuments({ personID: { $in: ids } });
      const remainingOrders = plan.orderIDs.length
        ? await Order.collection.countDocuments({ _id: { $in: plan.orderIDs } })
        : 0;
      const admins = await User.countDocuments({ role: 'system_admin' });
      if (remainingMongo.length || remainingActorReferences.length || countAsNumber(remainingGraph.records[0].get('count')) > 0 || remainingUsers > 0 || remainingOrders > 0) {
        fail('Post-delete verification failed; some matching records remain.');
      }
      console.log(JSON.stringify({
        deletedUsers: users.map((user) => ({ personID: user.personID, name: `${user.firstName} ${user.lastName}`.trim() })),
        deletedMongo,
        updatedMongo,
        clearedMetadata,
        graphPersonNodesBefore: graphUsers.length,
        remainingUsers,
        remainingOrders,
        remainingGraphNodes: countAsNumber(remainingGraph.records[0].get('count')),
        remainingAdminProfiles: admins
      }));
    }
  } else {
    fail('Unsupported operation.');
  }
} catch (error) {
  console.error(error?.message || String(error));
  process.exitCode = 1;
} finally {
  if (session) await session.close();
  if (driver) await driver.close();
  if (mongoose.connection.readyState) await mongoose.disconnect();
}
'@
  $program = $program.Replace("__PAYLOAD__", $payloadBase64).Replace("__OPERATION__", $Operation)
  $response = & kubectl exec -i -n $Namespace $pod -- node --input-type=module -e $program
  if ($LASTEXITCODE -ne 0) {
    throw "Backend database operation '$Operation' failed."
  }

  $jsonLine = $response | Where-Object { $_ -match '^\s*\{' } | Select-Object -Last 1
  if (-not $jsonLine) {
    throw "Backend database operation '$Operation' returned no result."
  }
  return ($jsonLine | ConvertFrom-Json)
}

function ConvertFrom-SecureStringToPlainText {
  param([Security.SecureString]$SecureString)
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecureString)
  try {
    return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  }
}

function Read-NewPassword {
  $firstSecure = Read-Host "New password (minimum 10 chars, upper/lower/number/symbol)" -AsSecureString
  $secondSecure = Read-Host "Confirm new password" -AsSecureString
  $first = ConvertFrom-SecureStringToPlainText $firstSecure
  $second = ConvertFrom-SecureStringToPlainText $secondSecure
  if ($first -cne $second) {
    throw "Passwords do not match."
  }
  if (
    $first.Length -lt 10 -or
    $first -match '\s' -or
    $first -notmatch '[A-Z]' -or
    $first -notmatch '[a-z]' -or
    $first -notmatch '\d' -or
    $first -notmatch '[^A-Za-z0-9]'
  ) {
    throw "Password does not meet the server's strength requirements."
  }
  return $first
}

function Invoke-JsonApi {
  param([string]$Method, [string]$Uri, [object]$Body)
  $json = ConvertTo-Json -InputObject $Body -Depth 10 -Compress
  try {
    return Invoke-RestMethod -Method $Method -Uri $Uri -ContentType "application/json" -Body $json -ErrorAction Stop
  } catch {
    $response = $_.Exception.Response
    if ($response -and $response.GetResponseStream()) {
      $reader = New-Object System.IO.StreamReader($response.GetResponseStream())
      $responseBody = $reader.ReadToEnd()
      if ($responseBody) {
        $parsed = $null
        try {
          $parsed = $responseBody | ConvertFrom-Json
        } catch {
          throw [System.Exception]::new($responseBody)
        }
        if ($parsed.error) { throw [System.Exception]::new([string]$parsed.error) }
        if ($parsed.message) { throw [System.Exception]::new([string]$parsed.message) }
      }
    }
    throw
  }
}

function Show-Users {
  $result = Invoke-BackendDatabase -Operation "list" -Payload @{}
  $graphIDs = @($result.neo4jUsers | ForEach-Object { $_.personID })
  $mongoIDs = @($result.mongoUsers | ForEach-Object { $_.personID })
  $rows = @(
    $result.mongoUsers | ForEach-Object {
      [pscustomobject]@{
        Name = "$($_.firstName) $($_.lastName)".Trim()
        Phone = $_.phone
        Email = $_.email
        Role = $_.role
        MongoDB = "Yes"
        Neo4j = if ($_.personID -in $graphIDs) { "Yes" } else { "No" }
        PersonID = $_.personID
      }
    }
    $result.neo4jUsers |
      Where-Object { $_.personID -notin $mongoIDs } |
      ForEach-Object {
        [pscustomobject]@{
          Name = "(profile missing in MongoDB)"
          Phone = ""
          Email = ""
          Role = ""
          MongoDB = "No"
          Neo4j = "Yes"
          PersonID = $_.personID
        }
      }
  )

  Write-Host "`nUsers (MongoDB: $($result.mongoUsers.Count); Neo4j Person nodes: $($graphIDs.Count))" -ForegroundColor Yellow
  $rows | Sort-Object Name | Format-Table -AutoSize

  $mongoOnly = @($mongoIDs | Where-Object { $_ -notin $graphIDs })
  $graphOnly = @($graphIDs | Where-Object { $_ -notin $mongoIDs })
  Write-Host "Mongo-only IDs: $($mongoOnly.Count); Neo4j-only IDs: $($graphOnly.Count)"
}

function Remove-SelectedUsers {
  $rawIDs = Read-Host "Enter exact personID(s), comma-separated"
  $ids = @($rawIDs.Split(",") | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  if ($ids.Count -eq 0) {
    throw "At least one personID is required."
  }

  $preview = Invoke-BackendDatabase -Operation "preview-delete" -Payload @{ personIDs = $ids }
  Write-Host "`nMatched MongoDB accounts:" -ForegroundColor Yellow
  $preview.users | ForEach-Object {
    [pscustomobject]@{ Name = "$($_.firstName) $($_.lastName)".Trim(); Role = $_.role; PersonID = $_.personID }
  } | Format-Table -AutoSize
  Write-Host "MongoDB records to delete:" ($preview.mongoReferences | ConvertTo-Json -Compress)
  Write-Host "MongoDB array/member references to remove:" ($preview.mongoArrayReferences | ConvertTo-Json -Compress)
  Write-Host "MongoDB audit/actor references to clear:" (
    @($preview.metadataReferences) + @($preview.actorReferences) | ConvertTo-Json -Compress
  )
  Write-Host "Orders matched by encrypted customer phone: $($preview.phoneMatchedOrders)"
  Write-Host "Groups created by selected users: $($preview.ownedGroups); group messages to delete: $($preview.groupMessages)"
  Write-Host "Neo4j Person nodes matched: $($preview.graphUsers.Count)"
  Write-Host "Neo4j nodes by matching user ID:" ($preview.graphNodesWithMatchingIDs | ConvertTo-Json -Compress)
  Write-Host "Neo4j connection records:" ($preview.graphConnectionRecords | ConvertTo-Json -Compress)
  Write-Warn "This permanently deletes linked MongoDB records, transactions, phone-matched orders, owned-group messages, and Neo4j user/dependent nodes. Shared group memberships are removed without deleting the group."
  $expected = "DELETE " + (($ids | Sort-Object) -join ",")
  $confirmation = Read-Host "Type '$expected' to continue"
  if ($confirmation -cne $expected) {
    Write-Host "Confirmation did not match; nothing was deleted." -ForegroundColor Yellow
    return
  }

  $result = Invoke-BackendDatabase -Operation "delete" -Payload @{ personIDs = $ids }
  $result | ConvertTo-Json -Depth 10
  Write-Ok "Deletion verified. Admin profiles were not targeted."
}

function Reset-SelectedUserPassword {
  $email = (Read-Host "Enter the user's registered email").Trim().ToLowerInvariant()
  if ($email -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') {
    throw "Enter a valid registered email."
  }

  $lookup = Invoke-BackendDatabase -Operation "lookup" -Payload @{ email = $email }
  if (-not $lookup.user) {
    throw "No account exists for '$email'."
  }
  $accountName = "$($lookup.user.firstName) $($lookup.user.lastName)".Trim()
  Write-Host "Account: $accountName <$($lookup.user.email)> [$($lookup.user.personID)]"
  if ((Read-Host "Type RESET $email to send a password-reset OTP") -cne "RESET $email") {
    Write-Host "Confirmation did not match; no OTP was sent." -ForegroundColor Yellow
    return
  }

  $apiRoot = $ApiBaseUrl.TrimEnd("/")
  $apiUri = [uri]$apiRoot
  if ($apiUri.Scheme -ne "https") {
    throw "Password reset requires an HTTPS API URL."
  }
  if ($apiRoot -notmatch '/api$') { $apiRoot = "$apiRoot/api" }
  $start = Invoke-JsonApi -Method "POST" -Uri "$apiRoot/auth/password-reset/start" -Body @{
    identifier = $email
    mode = "realtime"
  }
  Write-Ok "Password-reset OTP requested for $email. Check the user's email."
  if ($start.retryAfterSeconds) { Write-Host "Retry interval: $($start.retryAfterSeconds) seconds." }
  $otp = (Read-Host "Enter the OTP received by the account owner").Trim()
  if (-not $otp) { throw "OTP is required." }

  $password = Read-NewPassword
  try {
    $response = Invoke-JsonApi -Method "POST" -Uri "$apiRoot/auth/password-reset/confirm" -Body @{
      email = $email
      otp = $otp
      newPassword = $password
      confirmPassword = $password
    }
    Write-Ok "Password reset completed for $email."
  } finally {
    $password = $null
    $otp = $null
  }
}

function Grant-PremiumToUser {
  $email = (Read-Host "Enter the user's registered email").Trim().ToLowerInvariant()
  if ($email -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') {
    throw "Enter a valid registered email."
  }
  $lookup = Invoke-BackendDatabase -Operation "lookup" -Payload @{ email = $email }
  if (-not $lookup.user) {
    throw "No account exists for '$email'."
  }
  if ($lookup.user.role -ne "standard_user") {
    throw "Premium grants are only available for standard users."
  }

  Write-Host "Account: $($lookup.user.firstName) $($lookup.user.lastName) <$email>"
  Write-Host "Current subscription: $($lookup.user.subscriptionStatus) / $($lookup.user.subscriptionPlan), valid until $($lookup.user.subscriptionValidUntil)"
  Write-Host "1. 30 days`n2. 90 days`n3. 365 days"
  $choice = Read-Host "Select grant period"
  $durationDays = switch ($choice) {
    "1" { 30 }
    "2" { 90 }
    "3" { 365 }
    default { throw "Choose 1, 2, or 3." }
  }
  $expected = "GRANT PREMIUM $email $durationDays"
  if ((Read-Host "Type '$expected' to continue") -cne $expected) {
    Write-Host "Confirmation did not match; no premium access was changed." -ForegroundColor Yellow
    return
  }

  $result = Invoke-BackendDatabase -Operation "premium" -Payload @{
    personID = $lookup.user.personID
    durationDays = $durationDays
  }
  $result.user | Select-Object firstName, lastName, email, role, subscriptionStatus, subscriptionPlan, subscriptionValidUntil | Format-List
  Write-Ok "Premium access granted for $durationDays days."
}

try {
  $context = & kubectl config current-context 2>$null
  if ($LASTEXITCODE -ne 0 -or $context -ne $ClusterContext) {
    throw "Connect to production AKS first. Expected context '$ClusterContext'; current context is '$context'."
  }
  Write-Step "Production context verified: $context / namespace $Namespace"

  do {
    Write-Host "`nHyPe production admin tools"
    Write-Host "1. List users in MongoDB and Neo4j"
    Write-Host "2. Delete specific user(s) and dependent records"
    Write-Host "3. Reset a user's password using email OTP"
    Write-Host "4. Grant premium access to a standard user"
    Write-Host "5. Exit"
    $choice = Read-Host "Choose an operation"
    try {
      switch ($choice) {
        "1" { Show-Users }
        "2" { Remove-SelectedUsers }
        "3" { Reset-SelectedUserPassword }
        "4" { Grant-PremiumToUser }
        "5" { break }
        default { Write-Warn "Choose a number from 1 to 5." }
      }
    } catch {
      Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
    }
  } while ($choice -ne "5")
} catch {
  Write-Error $_
  exit 1
}
