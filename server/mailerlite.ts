import MailerLite from '@mailerlite/mailerlite-nodejs';

const apiKey = process.env.MAILERLITE_API_KEY;

if (!apiKey) {
  console.warn('MAILERLITE_API_KEY is not set. MailerLite integration will be disabled.');
}

const mailerlite = apiKey ? new MailerLite({ api_key: apiKey }) : null;

export interface MailerLiteSubscriber {
  email: string;
  fields?: {
    name?: string;
    company?: string;
    phone?: string;
  };
  groups?: string[];
}

export const mailerliteService = {
  isConfigured(): boolean {
    return mailerlite !== null;
  },

  async getGroups(): Promise<any[]> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const response = await mailerlite.groups.get({ limit: 100, page: 1, sort: 'name' });
      return response.data?.data || [];
    } catch (error: any) {
      console.error('MailerLite getGroups error:', error.message);
      throw error;
    }
  },

  async createGroup(name: string): Promise<any> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const response = await mailerlite.groups.create({ name });
      return response.data?.data;
    } catch (error: any) {
      console.error('MailerLite createGroup error:', error.message);
      throw error;
    }
  },

  async addSubscriber(subscriber: MailerLiteSubscriber): Promise<any> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const response = await mailerlite.subscribers.createOrUpdate({
        email: subscriber.email,
        fields: subscriber.fields,
        groups: subscriber.groups,
      });
      return response.data?.data;
    } catch (error: any) {
      console.error('MailerLite addSubscriber error:', error.message);
      throw error;
    }
  },

  async addSubscriberToGroup(subscriberId: string, groupId: string): Promise<any> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const response = await mailerlite.groups.assignSubscriber(groupId, subscriberId);
      return response.data?.data;
    } catch (error: any) {
      console.error('MailerLite assignToGroup error:', error.message);
      throw error;
    }
  },

  async bulkAddSubscribers(subscribers: MailerLiteSubscriber[], groupId?: string): Promise<{ success: number; failed: number; errors: string[] }> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const subscriber of subscribers) {
      try {
        await this.addSubscriber({
          ...subscriber,
          groups: groupId ? [groupId] : subscriber.groups,
        });
        success++;
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error: any) {
        failed++;
        errors.push(`${subscriber.email}: ${error.message}`);
      }
    }

    return { success, failed, errors };
  },

  async getSubscribers(limit: number = 100): Promise<any[]> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const response = await mailerlite.subscribers.get({ limit });
      return response.data?.data || [];
    } catch (error: any) {
      console.error('MailerLite getSubscribers error:', error.message);
      throw error;
    }
  },

  async createCampaignDraft(params: {
    name: string;
    subject: string;
    fromEmail: string;
    fromName: string;
    htmlContent?: string;
    plainText?: string;
    skipContent?: boolean;
  }): Promise<any> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const emailData: any = {
        subject: params.subject,
        from: params.fromEmail,
        from_name: params.fromName,
      };
      
      if (!params.skipContent && params.htmlContent) {
        emailData.content = params.htmlContent;
      }
      
      const campaignData: any = {
        name: params.name,
        language_id: 4,
        type: 'regular',
        emails: [emailData],
      };
      console.log('Creating MailerLite campaign with params:', JSON.stringify({ ...campaignData, emails: [{ ...campaignData.emails[0], content: emailData.content ? '[HTML content truncated]' : '[No content - add in MailerLite]' }] }, null, 2));
      const response = await mailerlite.campaigns.create(campaignData);
      return response.data?.data;
    } catch (error: any) {
      console.error('MailerLite createCampaignDraft error:', error.message);
      if (error.response?.data) {
        console.error('MailerLite API error details:', JSON.stringify(error.response.data, null, 2));
      }
      throw new Error(`MailerLite campaign creation failed: ${error.response?.data?.message || error.message} - Details: ${JSON.stringify(error.response?.data?.errors || {})}`);
    }
  },

  async getCampaigns(status?: string): Promise<any[]> {
    if (!mailerlite) throw new Error('MailerLite is not configured');
    try {
      const params: any = { limit: 100 };
      if (status) params.filter = { status };
      const response = await mailerlite.campaigns.get(params);
      return response.data?.data || [];
    } catch (error: any) {
      console.error('MailerLite getCampaigns error:', error.message);
      throw error;
    }
  },
};

export default mailerliteService;
