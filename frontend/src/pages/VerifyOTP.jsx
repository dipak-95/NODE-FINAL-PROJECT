import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { KeyRound } from 'lucide-react';

const VerifyOTP = () => {
    const [otp, setOtp] = useState('');
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email || '';

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/auth/verify-otp', { email, otp });
            toast.success('Account verified successfully. Please login.');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Verification failed');
        }
    };

    if (!email) {
        navigate('/register');
        return null;
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-4">
            <div className="w-full max-w-md card">
                <div className="text-center mb-8">
                    <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <KeyRound className="w-8 h-8 text-indigo-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800">Verify OTP</h2>
                    <p className="text-gray-500 mt-2">Enter the OTP sent to {email}</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">OTP</label>
                        <input type="text" required className="input-field text-center tracking-widest text-lg" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="000000" maxLength={6} />
                    </div>
                    <button type="submit" className="w-full btn-primary">Verify Account</button>
                </form>
            </div>
        </div>
    );
};

export default VerifyOTP;
