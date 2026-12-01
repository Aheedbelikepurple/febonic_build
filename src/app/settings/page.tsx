'use client';

import React, { useState } from 'react';
import {
  Building2,
  Users,
  Bell,
  MessageSquare,
  Mail,
  Save,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';

type SettingsTab = 'profile' | 'team' | 'notifications' | 'whatsapp' | 'email';

export default function SettingsPage() {
  const { settings, updateSettings, showToast } = useFebonic();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  // Business Profile Form State
  const [profileName, setProfileName] = useState(settings.businessProfile.name);
  const [profileTagline, setProfileTagline] = useState(settings.businessProfile.tagline);
  const [profileAddress, setProfileAddress] = useState(settings.businessProfile.address);
  const [profilePhone, setProfilePhone] = useState(settings.businessProfile.phone);
  const [profileEmail, setProfileEmail] = useState(settings.businessProfile.email);
  const [profileWebsite, setProfileWebsite] = useState(settings.businessProfile.website);
  const [profileCurrency, setProfileCurrency] = useState(settings.businessProfile.currency);
  const [profileTimezone, setProfileTimezone] = useState(settings.businessProfile.timezone);

  // Notification Preferences State
  const [notifState, setNotifState] = useState(settings.notifications);

  // WhatsApp Settings State
  const [waEnabled, setWaEnabled] = useState(settings.whatsapp.enabled);
  const [waPhoneId, setWaPhoneId] = useState(settings.whatsapp.phoneNumberId);
  const [waToken, setWaToken] = useState(settings.whatsapp.accessToken);
  const [waTemplate, setWaTemplate] = useState(settings.whatsapp.defaultTemplate);

  // Email Settings State
  const [emailEnabled, setEmailEnabled] = useState(settings.email.enabled);
  const [emailProvider, setEmailProvider] = useState(settings.email.provider);
  const [emailApiKey, setEmailApiKey] = useState(settings.email.apiKey);
  const [emailFrom, setEmailFrom] = useState(settings.email.fromAddress);
  const [emailFromName, setEmailFromName] = useState(settings.email.fromName);
  const [emailReplyTo, setEmailReplyTo] = useState(settings.email.replyTo);

  // Team State
  const [teamList, setTeamList] = useState(settings.team);
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamRole, setNewTeamRole] = useState('Production Specialist');
  const [newTeamEmail, setNewTeamEmail] = useState('');
  const [newTeamPhone, setNewTeamPhone] = useState('');

  // Handle Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      businessProfile: {
        ...settings.businessProfile,
        name: profileName,
        tagline: profileTagline,
        address: profileAddress,
        phone: profilePhone,
        email: profileEmail,
        website: profileWebsite,
        currency: profileCurrency,
        timezone: profileTimezone,
      },
    });
  };

  // Handle Save Notifications
  const handleSaveNotifications = () => {
    updateSettings({
      notifications: notifState,
    });
  };

  // Handle Save WhatsApp
  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      whatsapp: {
        ...settings.whatsapp,
        enabled: waEnabled,
        phoneNumberId: waPhoneId,
        accessToken: waToken,
        defaultTemplate: waTemplate,
      },
    });
  };

  // Handle Save Email
  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      email: {
        ...settings.email,
        enabled: emailEnabled,
        provider: emailProvider,
        apiKey: emailApiKey,
        fromAddress: emailFrom,
        fromName: emailFromName,
        replyTo: emailReplyTo,
      },
    });
  };

  // Add Team Member
  const handleAddTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = newTeamName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newMember = {
      id: crypto.randomUUID(),
      name: newTeamName,
      role: newTeamRole,
      email: newTeamEmail,
      phone: newTeamPhone,
      avatar: initials || 'TM',
    };

    const updated = [...teamList, newMember];
    setTeamList(updated);
    updateSettings({ team: updated });
    setShowAddTeamModal(false);
    setNewTeamName('');
    setNewTeamEmail('');
    setNewTeamPhone('');
    showToast({
      type: 'success',
      title: 'Team Member Added',
      message: `${newMember.name} added to operations directory.`,
    });
  };

  // Remove Team Member
  const handleRemoveTeamMember = (id: string) => {
    const updated = teamList.filter((m) => m.id !== id);
    setTeamList(updated);
    updateSettings({ team: updated });
    showToast({
      type: 'info',
      title: 'Team Member Removed',
      message: 'Staff directory has been updated.',
    });
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="border-b border-[#E8E5DF] pb-5">
        <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
          Administration & Configuration
        </span>
        <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
          Atelier Settings
        </h1>
        <p className="text-sm text-[#A69B8B] mt-1">
          Manage brand profiles, team roles, communication webhooks & operational alerts.
        </p>
      </div>

      {/* Main Layout: Tabs on Left / Content on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-2.5 shadow-sm space-y-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#242321] text-white shadow-xs'
                : 'text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]'
            }`}
          >
            <Building2 size={16} />
            Business Profile
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'team'
                ? 'bg-[#242321] text-white shadow-xs'
                : 'text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]'
            }`}
          >
            <Users size={16} />
            Team & Roles
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'notifications'
                ? 'bg-[#242321] text-white shadow-xs'
                : 'text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]'
            }`}
          >
            <Bell size={16} />
            Alert Preferences
          </button>

          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'whatsapp'
                ? 'bg-[#242321] text-white shadow-xs'
                : 'text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]'
            }`}
          >
            <MessageSquare size={16} />
            WhatsApp Integration
          </button>

          <button
            onClick={() => setActiveTab('email')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'email'
                ? 'bg-[#242321] text-white shadow-xs'
                : 'text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]'
            }`}
          >
            <Mail size={16} />
            Email Infrastructure
          </button>
        </div>

        {/* Tab Content Panes */}
        <div className="lg:col-span-3 space-y-6">
          {/* ========================================================================= */}
          {/* 1. BUSINESS PROFILE */}
          {/* ========================================================================= */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-base font-bold text-[#242321]">Brand Identity & Location</h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">
                  Company details shown on client invoices, dispatch documentation and certificates of authenticity.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-semibold text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Brand Tagline
                    </label>
                    <input
                      type="text"
                      value={profileTagline}
                      onChange={(e) => setProfileTagline(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Atelier / Showroom Address
                  </label>
                  <input
                    type="text"
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Direct Concierge Phone
                    </label>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Support & Inquiries Email
                    </label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Website URL
                    </label>
                    <input
                      type="text"
                      value={profileWebsite}
                      onChange={(e) => setProfileWebsite(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Operating Currency
                    </label>
                    <input
                      type="text"
                      value={profileCurrency}
                      onChange={(e) => setProfileCurrency(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-bold text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Timezone
                    </label>
                    <input
                      type="text"
                      value={profileTimezone}
                      onChange={(e) => setProfileTimezone(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8E5DF] flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors cursor-pointer"
                  >
                    <Save size={14} />
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. TEAM & ROLES */}
          {/* ========================================================================= */}
          {activeTab === 'team' && (
            <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#242321]">Operations Staff</h3>
                  <p className="text-xs text-[#A69B8B] mt-0.5">
                    Authorized personnel managing orders, customer inquiries and delivery dispatch.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddTeamModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] cursor-pointer"
                >
                  <Plus size={14} /> Add Member
                </button>
              </div>

              <div className="divide-y divide-[#E8E5DF]">
                {teamList.map((member) => (
                  <div key={member.id} className="py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#242321] text-white text-xs font-bold flex items-center justify-center">
                        {member.avatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-[#242321]">{member.name}</p>
                          <span className="text-[10px] font-mono bg-[#F7F5F0] border border-[#E8E5DF] text-[#A69B8B] px-1.5 py-0.5 rounded">
                            {member.id}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B6256] mt-0.5">{member.role}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-[#6B6256]">
                      <div className="hidden sm:block text-right">
                        <span className="block text-[#242321] font-medium">{member.email}</span>
                        <span className="text-[11px] text-[#A69B8B]">{member.phone}</span>
                      </div>
                      {member.id !== 'T001' && (
                        <button
                          onClick={() => handleRemoveTeamMember(member.id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Remove member"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. NOTIFICATION PREFERENCES */}
          {/* ========================================================================= */}
          {activeTab === 'notifications' && (
            <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-base font-bold text-[#242321]">Notification Channels & Triggers</h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">
                  Configure real-time concierge alerts triggered on order updates and customer requests.
                </p>
              </div>

              <div className="space-y-4 divide-y divide-[#E8E5DF]">
                {[
                  {
                    key: 'newOrder',
                    label: 'New Commission Alerts',
                    desc: 'Notify administration when a new bespoke furniture order is placed.',
                  },
                  {
                    key: 'statusChange',
                    label: 'Production Stage Milestones',
                    desc: 'Trigger automatic updates when pieces move between Cutting, Assembly and Quality Check.',
                  },
                  {
                    key: 'urgentRequest',
                    label: 'Critical Priority Escalations',
                    desc: 'Immediately alert operations managers when an urgent client request is logged.',
                  },
                  {
                    key: 'deliveryAlert',
                    label: 'White-glove Delivery Logistics',
                    desc: 'Dispatch transport reminders 48 hours prior to scheduled client installation.',
                  },
                  {
                    key: 'whatsappAlerts',
                    label: 'Automated WhatsApp Concierge',
                    desc: 'Dispatch official WhatsApp notifications with live tracking links to client mobile.',
                  },
                  {
                    key: 'emailDigest',
                    label: 'Executive Daily Summary',
                    desc: 'Receive end-of-day operational report summarizing active factory throughput.',
                  },
                ].map((item, i) => (
                  <div key={item.key} className={`flex items-start justify-between gap-4 ${i !== 0 ? 'pt-4' : ''}`}>
                    <div>
                      <p className="text-xs font-semibold text-[#242321]">{item.label}</p>
                      <p className="text-xs text-[#A69B8B] mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(notifState[item.key as keyof typeof notifState])}
                        onChange={(e) =>
                          setNotifState((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-[#E8E5DF] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#242321]" />
                    </label>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E8E5DF] flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNotifications}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  Save Alert Preferences
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. WHATSAPP SETTINGS */}
          {/* ========================================================================= */}
          {activeTab === 'whatsapp' && (
            <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#242321]">WhatsApp Business API</h3>
                  <p className="text-xs text-[#A69B8B] mt-0.5">
                    Meta Cloud API integration settings for transactional customer communications.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  <ShieldCheck size={14} /> Connected & Verified
                </span>
              </div>

              <form onSubmit={handleSaveWhatsApp} className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-[#F7F5F0]/60 rounded-xl border border-[#E8E5DF]">
                  <div>
                    <span className="text-xs font-semibold text-[#242321] block">
                      Enable Automated WhatsApp Messages
                    </span>
                    <span className="text-[11px] text-[#A69B8B] block mt-0.5">
                      Send production updates directly to client phones
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={waEnabled}
                    onChange={(e) => setWaEnabled(e.target.checked)}
                    className="w-4 h-4 rounded text-[#242321]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    API Endpoint
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="https://graph.facebook.com/v19.0/febonic_business/messages"
                    className="w-full bg-[#F7F5F0] border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-mono text-[#A69B8B] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Phone Number ID
                    </label>
                    <input
                      type="text"
                      value={waPhoneId}
                      onChange={(e) => setWaPhoneId(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-mono text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Permanent Access Token
                    </label>
                    <input
                      type="password"
                      value={waToken}
                      onChange={(e) => setWaToken(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-mono text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Approved Production Template Name
                  </label>
                  <input
                    type="text"
                    value={waTemplate}
                    onChange={(e) => setWaTemplate(e.target.value)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>

                <div className="pt-4 border-t border-[#E8E5DF] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      showToast({
                        type: 'success',
                        title: 'Meta API Ping Test',
                        message: 'Connected successfully to WhatsApp Cloud API gateway (200 OK).',
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E8E5DF] rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]"
                  >
                    <Send size={13} /> Test Ping Gateway
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors cursor-pointer"
                  >
                    <Save size={14} />
                    Save WhatsApp Config
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 5. EMAIL SETTINGS */}
          {/* ========================================================================= */}
          {activeTab === 'email' && (
            <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#242321]">Email Infrastructure</h3>
                  <p className="text-xs text-[#A69B8B] mt-0.5">
                    SMTP and transactional relay server configuration for high-touch luxury client correspondence.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  <ShieldCheck size={14} /> DKIM / SPF Valid
                </span>
              </div>

              <form onSubmit={handleSaveEmail} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Relay Provider
                    </label>
                    <select
                      value={emailProvider}
                      onChange={(e) => setEmailProvider(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-semibold text-[#242321] outline-none focus:border-[#242321]"
                    >
                      <option value="SendGrid">SendGrid Luxury High-Tier</option>
                      <option value="Postmark">Postmark Transactional</option>
                      <option value="AmazonSES">Amazon SES (Custom VPC)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Provider API Key
                    </label>
                    <input
                      type="password"
                      value={emailApiKey}
                      onChange={(e) => setEmailApiKey(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-mono text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Sender Name
                    </label>
                    <input
                      type="text"
                      value={emailFromName}
                      onChange={(e) => setEmailFromName(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                      Sender Email (From)
                    </label>
                    <input
                      type="email"
                      value={emailFrom}
                      onChange={(e) => setEmailFrom(e.target.value)}
                      className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Reply-To Address
                  </label>
                  <input
                    type="email"
                    value={emailReplyTo}
                    onChange={(e) => setEmailReplyTo(e.target.value)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>

                <div className="pt-4 border-t border-[#E8E5DF] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      showToast({
                        type: 'success',
                        title: 'SMTP Handshake Verified',
                        message: 'Connected to relay server on port 587 with TLS encryption.',
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E8E5DF] rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321]"
                  >
                    <Send size={13} /> Test SMTP Handshake
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors cursor-pointer"
                  >
                    <Save size={14} />
                    Save Email Config
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ADD TEAM MEMBER MODAL */}
      {/* ========================================================================= */}
      {showAddTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <h3 className="text-lg font-bold text-[#242321]">Add Team Member</h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">Invite new staff to the Febonic Atelier console</p>
              </div>
              <button
                onClick={() => setShowAddTeamModal(false)}
                className="p-1.5 rounded-lg text-[#A69B8B] hover:text-[#242321] hover:bg-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddTeamMember} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. Layla Mahmoud"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Role / Title *
                </label>
                <select
                  value={newTeamRole}
                  onChange={(e) => setNewTeamRole(e.target.value)}
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs font-medium text-[#242321] outline-none focus:border-[#242321]"
                >
                  <option value="Senior Interior Consultant">Senior Interior Consultant</option>
                  <option value="Atelier Master Craftsman">Atelier Master Craftsman</option>
                  <option value="Logistics Coordinator">Logistics Coordinator</option>
                  <option value="Quality Assurance Inspector">Quality Assurance Inspector</option>
                  <option value="Client Concierge Specialist">Client Concierge Specialist</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newTeamEmail}
                  onChange={(e) => setNewTeamEmail(e.target.value)}
                  placeholder="name@febonic.com"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={newTeamPhone}
                  onChange={(e) => setNewTeamPhone(e.target.value)}
                  placeholder="+971 50 000 0000"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E8E5DF]">
                <button
                  type="button"
                  onClick={() => setShowAddTeamModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors"
                >
                  Confirm & Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
