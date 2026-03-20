type StoredAsset = {
  key: string;
  url: string;
};

export async function buildAssetUrl(key: string): Promise<StoredAsset> {
  return {
    key,
    url: `/downloads/${key}`
  };
}

export async function uploadPlaceholderAsset(key: string) {
  return buildAssetUrl(key);
}
