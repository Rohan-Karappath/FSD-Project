import React from 'react';
import { Shield, Lock, User, ArrowRight, GraduationCap, CheckCircle } from 'lucide-react';

export default function LoginScreen({ handleLogin }) {
  return (
    <div className="login-page-wrapper">
      <div className="login-container-split">
        
        {/* LEFT SIDE: Branding */}
        <div className="login-brand-side">
          <div className="brand-content animate-fade-in">
            <div className="brand-logo-large">
              <GraduationCap size={48} />
            </div>
            <h1 className="brand-name">EduTrack ERP</h1>
            <p className="brand-tagline">
              The complete ecosystem for modern education. Seamlessly manage 
              students, faculty, and academic resources in one unified platform.
            </p>
            
            <div className="brand-feature-list">
              <div className="feature-item-row">
                <CheckCircle size={18} className="feature-icon-blue" />
                <span>Unified Campus Management</span>
              </div>
              <div className="feature-item-row">
                <CheckCircle size={18} className="feature-icon-blue" />
                <span>Real-time Academic Analytics</span>
              </div>
              <div className="feature-item-row">
                <CheckCircle size={18} className="feature-icon-blue" />
                <span>Secure Cloud Data Storage</span>
              </div>
            </div>

            <div className="brand-version-pills">
              <span className="feature-pill">v2.6.0 Stable</span>
              <span className="feature-pill">SSL Encrypted</span>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Credentials Form */}
        <div className="login-form-side">
          <div className="login-card-inner">
            <div className="form-header">
              <div className="icon-badge-container">
                <Shield className="text-blue-600" size={32} />
              </div>
              <h2 className="login-heading">Account Authentication</h2>
              <p className="login-subtext">Access restricted to authorized personnel</p>
            </div>

            <form onSubmit={handleLogin} className="login-form">
              <div className="input-group-container">
                <label className="input-label-text">Identification ID</label>
                <div className="input-field-wrapper">
                  <User size={18} className="field-icon" />
                  <input 
                    type="text" 
                    name="id" 
                    className="login-input-field"
                    placeholder="e.g. ADM001, STU101" 
                    id="id"
                    required 
                  />
                </div>
              </div>

              <div className="input-group-container">
                <label className="input-label-text">Security Password</label>
                <div className="input-field-wrapper">
                  <Lock size={18} className="field-icon" />
                  <input 
                    type="password" 
                    name="password" 
                    className="login-input-field"
                    placeholder="••••••••" 
                    id="password"
                    required 
                  />
                </div>
              </div>

              <button type="submit" className="login-action-btn">
                Confirm & Sign In <ArrowRight size={20} />
              </button>
            </form>

            <div className="login-footer-note">
              <p>System Maintenance: 12:00 AM - 02:00 AM IST</p>
              <p className="mt-1">© 2026 EduTrack Solutions</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}