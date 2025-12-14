type ChannelInfo = { id: string, url: string };

export interface GuildData {
  channels?: {
    logs?: ChannelInfo;
  };
  counters: {
    feedback?: number;
    sugestao?: number;
    report?: number;
  };
}
