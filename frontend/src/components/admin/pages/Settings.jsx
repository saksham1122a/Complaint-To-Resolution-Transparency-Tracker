import React, { useState } from 'react';
import { 
  FiSave, FiBell, FiMail, FiLock, FiUser, 
  FiShield, FiDatabase, FiInfo, FiAlertCircle,
  FiChevronRight, FiCheck, FiSettings, FiRefreshCw,
  FiClock, FiMessageSquare, FiDownload, FiUpload,
  FiCheckCircle, FiAlertTriangle, FiTool
} from 'react-icons/fi';
import styles from "../../AdminLayout.module.css";

// Custom styled components for settings
const SettingCard = ({ children, title, icon: Icon }) => (
  <div className={styles.settingCard}>
    <div className={styles.settingCardHeader}>
      {Icon && <Icon className={styles.settingCardIcon} />}
      <h3 className={styles.settingCardTitle}>{title}</h3>
    </div>
    <div className={styles.settingCardContent}>
      {children}
    </div>
  </div>
);

const ToggleSwitch = ({ checked, onChange, id, label, disabled = false }) => (
  <label className={`${styles.toggleSwitch} ${disabled ? styles.disabled : ''}`}>
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      id={id}
      disabled={disabled}
    />
    <span className={styles.slider}></span>
    {label && <span className={styles.toggleLabel}>{label}</span>}
  </label>
);

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [settings, setSettings] = useState({
    siteTitle: 'Complaint Resolution System',
    adminEmail: 'admin@example.com',
    itemsPerPage: 10,
    enableEmailNotifications: true,
    notificationFrequency: 'daily',
    enableSMS: false,
    smsGateway: 'twilio',
    passwordMinLength: 8,
    requireSpecialChar: true,
    requireNumber: true,
    requireUppercase: true,
    sessionTimeout: 30,
    enable2FA: false,
    backupFrequency: 'weekly',
    backupToCloud: true,
    enableMaintenance: false,
    maintenanceMessage: 'We are currently performing scheduled maintenance. We\'ll be back shortly!',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would save these settings to your backend
      // await api.saveSettings(settings);
      
      setSaveStatus({
        type: 'success',
        message: 'Settings saved successfully!'
      });
    } catch (error) {
      setSaveStatus({
        type: 'error',
        message: 'Failed to save settings. Please try again.'
      });
    } finally {
      setIsSaving(false);
      
      // Clear status message after 5 seconds
      setTimeout(() => {
        setSaveStatus(null);
      }, 5000);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className={styles.settingsGrid}>
            <SettingCard title="General Settings" icon={FiInfo}>
              <div className={styles.formGroup}>
                <label className={styles.inputLabel}>Site Title</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    name="siteTitle"
                    value={settings.siteTitle}
                    onChange={handleChange}
                    className={styles.formInput}
                    placeholder="Enter site title"
                  />
                </div>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.inputLabel}>Admin Email</label>
                <div className={styles.inputWrapper}>
                  <input
                    type="email"
                    name="adminEmail"
                    value={settings.adminEmail}
                    onChange={handleChange}
                    className={styles.formInput}
                    placeholder="admin@example.com"
                  />
                </div>
              </div>
            </SettingCard>
          </div>
        );
      
      case 'notifications':
        return (
          <div className={styles.settingsGrid}>
            <SettingCard title="Email Notifications" icon={FiMail}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <h4 className={styles.settingTitle}>Email Notifications</h4>
                  <p className={styles.settingDescription}>
                    Receive email notifications for important events and updates
                  </p>
                </div>
                <ToggleSwitch 
                  id="enableEmailNotifications"
                  checked={settings.enableEmailNotifications}
                  onChange={handleChange}
                />
              </div>
            </SettingCard>
          </div>
        );
      
      case 'security':
        return (
          <div className={styles.settingsGrid}>
            <SettingCard title="Security Settings" icon={FiShield}>
              <div className={styles.formGroup}>
                <label className={styles.inputLabel}>Session Timeout</label>
                <div className={styles.rangeInputWrapper}>
                  <input
                    type="range"
                    name="sessionTimeout"
                    min="5"
                    max="1440"
                    step="5"
                    value={settings.sessionTimeout}
                    onChange={handleChange}
                    className={styles.rangeInput}
                  />
                  <span className={styles.rangeValue}>
                    {settings.sessionTimeout} {settings.sessionTimeout === 1 ? 'minute' : 'minutes'}
                  </span>
                </div>
              </div>
            </SettingCard>
          </div>
        );
      
      case 'maintenance':
        return (
          <div className={styles.settingsGrid}>
            <SettingCard title="Maintenance Mode" icon={FiTool}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <h4 className={styles.settingTitle}>Enable Maintenance Mode</h4>
                  <p className={styles.settingDescription}>
                    Temporarily take the system offline for maintenance
                  </p>
                </div>
                <ToggleSwitch 
                  id="enableMaintenance"
                  checked={settings.enableMaintenance}
                  onChange={handleChange}
                />
              </div>
            </SettingCard>
          </div>
        );
      
      default:
        return (
          <div className={styles.emptyState}>
            <FiSettings className={styles.emptyStateIcon} />
            <h3>Settings not found</h3>
          </div>
        );
    }
  };

  return (
    <div className={styles.settingsContainer}>
      <div className={styles.settingsHeader}>
        <h1 className={styles.pageTitle}>
          <FiSettings className={styles.icon} /> System Settings
        </h1>
        {saveStatus && (
          <div className={`${styles.saveStatus} ${styles[saveStatus.type]}`}>
            {saveStatus.message}
          </div>
        )}
      </div>
      
      <div className={styles.settingsTabs}>
        <button 
          type="button"
          className={`${styles.settingsTab} ${activeTab === 'general' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('general')}
        >
          <FiInfo className={styles.icon} /> General
        </button>
        <button 
          type="button"
          className={`${styles.settingsTab} ${activeTab === 'notifications' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          <FiBell className={styles.icon} /> Notifications
        </button>
        <button 
          type="button"
          className={`${styles.settingsTab} ${activeTab === 'security' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <FiShield className={styles.icon} /> Security
        </button>
        <button 
          type="button"
          className={`${styles.settingsTab} ${activeTab === 'maintenance' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('maintenance')}
        >
          <FiRefreshCw className={styles.icon} /> Maintenance
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className={styles.settingsForm}>
        <div className={styles.settingsContent}>
          {renderTabContent()}
        </div>
        
        <div className={styles.formActions}>
          <button 
            type="submit" 
            className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSave}`}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <FiRefreshCw className={`${styles.icon} ${styles.spin}`} />
                Saving...
              </>
            ) : (
              <>
                <FiSave className={styles.icon} />
                Save All Changes
              </>
            )}
          </button>
          <button 
            type="button" 
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => window.location.reload()}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;