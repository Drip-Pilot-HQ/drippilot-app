export interface WorkspaceSettings {
  /** For campaigns and AI replies that have no time zone of their own. */
  timezone: string;
  /** True: nobody chose the time zone yet. */
  timezoneIsDefault: boolean;
  /** HH:MM */
  quietHoursStart: string;
  /** HH:MM */
  quietHoursEnd: string;
  /** False: only AI replies wait for the end of the quiet hours. */
  quietHoursForCampaigns: boolean;
  /** The owner gets an email about the day, in the evening. */
  dailyBrief: boolean;
}

export type UpdateWorkspaceSettingsDto = Partial<
  Omit<WorkspaceSettings, "timezoneIsDefault">
>;
