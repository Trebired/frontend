type FrontendCmsConfig = {
  editorOrigins?: readonly string[];
  enabled?: boolean;
  mediaBase?: string;
  site?: string;
};

type NormalizedFrontendCmsConfig = {
  editorOrigins: string[];
  enabled: boolean;
  mediaBase: string;
  site: string;
};

export type { FrontendCmsConfig, NormalizedFrontendCmsConfig };
