const appDownloadShareUrl =
  "https://drive.google.com/file/d/1ccpOx7C1_YflTIEt7oSR3lx3esIYpZwO/view?usp=sharing";

const googleDriveFileId = appDownloadShareUrl.match(/\/d\/([^/]+)/)?.[1];

export const appDownloadUrl = googleDriveFileId
  ? `https://drive.google.com/uc?export=download&id=${googleDriveFileId}`
  : appDownloadShareUrl;
