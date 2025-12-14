export interface MemberData {
    wallet?: {
        coins?: number
    }
}

export interface EmbedDraft {
  title?: string;
  description?: string;
  url?: string;
  author?: {
    name?: string;
    url?: string;
  };
  thumbnail?: string;
  image?: string;
  color?: number;
}

export interface MemberData {
  wallet?: {
    coins?: number;
  };

  embedDraft?: EmbedDraft;
}
