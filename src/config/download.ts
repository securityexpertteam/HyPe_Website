const appDownloadShareUrl =
  import.meta.env.VITE_APP_DOWNLOAD_URL ??
  "https://drive.google.com/file/d/1S4VPyB6Xj62FxAXDiAxoiFkRrYGQppi1/view?usp=sharing";

const googleDriveFileId = appDownloadShareUrl.match(/\/d\/([^/]+)/)?.[1];

export const appDownloadUrl = googleDriveFileId
  ? `https://drive.google.com/uc?export=download&id=${googleDriveFileId}`
  : appDownloadShareUrl;
