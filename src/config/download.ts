const appDownloadShareUrl =
  import.meta.env.VITE_APP_DOWNLOAD_URL ??
  "https://drive.google.com/file/d/1l9fbD7dy6kBIyppcWTjjSdISQAP0jYNA/view?usp=sharing";

const googleDriveFileId = appDownloadShareUrl.match(/\/d\/([^/]+)/)?.[1];

export const appDownloadUrl = googleDriveFileId
  ? `https://drive.google.com/uc?export=download&id=${googleDriveFileId}`
  : appDownloadShareUrl;
