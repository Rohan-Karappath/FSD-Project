import React from 'react';

export default function LoginScreen({ handleLogin }) {
  return (
    <div className="login-screen">
      {/* The glass-effect class ensures it matches your premium theme */}
      <form onSubmit={handleLogin} className="glass-effect p-8 w-96">
        <h2 className="mb-6 text-center text-white">EduTrack Portal</h2>
        
        <div className="form-group mb-4">
          <label className="text-white text-sm block mb-2">User ID</label>
          <input 
            name="id" 
            type="text" 
            placeholder="ADM / FAC / STU" 
            className="input-field-alt" 
            required 
          />
        </div>

        <div className="form-group mb-6">
          <label className="text-white text-sm block mb-2">Password</label>
          <input 
            name="password" 
            type="password" 
            placeholder="••••••••" 
            className="input-field-alt" 
            required 
          />
        </div>

        <button type="submit" className="btn-primary w-full">
          Sign In
        </button>
        
        <p className="mt-4 text-center text-xs text-white opacity-60">
          Enter your institutional credentials to continue.
        </p>
      </form>
    </div>
  );
}