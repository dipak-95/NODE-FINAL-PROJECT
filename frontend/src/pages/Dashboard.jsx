import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Plus, Trash2, Edit, Upload } from 'lucide-react';

const Dashboard = () => {
    const { admin, logout, setAdmin } = useAuth();
    const [students, setStudents] = useState([]);
    const [formData, setFormData] = useState({ name: '', email: '', course: '', phone: '' });
    const [editId, setEditId] = useState(null);
    const [profilePic, setProfilePic] = useState(null);

    const api = axios.create({
        baseURL: 'http://localhost:5000/api',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await api.get('/admin/students');
            setStudents(res.data);
        } catch (error) {
            toast.error('Failed to fetch students');
        }
    };

    const handleStudentSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api.put(`/admin/students/${editId}`, formData);
                toast.success('Student updated');
            } else {
                await api.post('/admin/students', formData);
                toast.success('Student added');
            }
            setFormData({ name: '', email: '', course: '', phone: '' });
            setEditId(null);
            fetchStudents();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await api.delete(`/admin/students/${id}`);
                toast.success('Student deleted');
                fetchStudents();
            } catch (error) {
                toast.error('Failed to delete');
            }
        }
    };

    const handleEdit = (student) => {
        setFormData({ name: student.name, email: student.email, course: student.course, phone: student.phone });
        setEditId(student._id);
    };

    const handleProfilePicUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const data = new FormData();
        data.append('profilePic', file);

        try {
            const res = await api.post('/auth/upload-profile-pic', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAdmin({ ...admin, profilePic: res.data.profilePic });
            toast.success('Profile picture updated');
        } catch (error) {
            toast.error('Failed to upload picture');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-10">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <div className="relative group cursor-pointer">
                            {admin?.profilePic ? (
                                <img src={`http://localhost:5000${admin.profilePic}`} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-indigo-200" />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-indigo-200">
                                    <User className="w-6 h-6 text-indigo-600" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <label className="cursor-pointer">
                                    <Upload className="w-5 h-5 text-white" />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleProfilePicUpload} />
                                </label>
                            </div>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">{admin?.name}'s Dashboard</h1>
                            <p className="text-sm text-gray-500">{admin?.email}</p>
                        </div>
                    </div>
                    <button onClick={logout} className="flex items-center space-x-2 text-gray-600 hover:text-red-600 transition-colors bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg font-medium">
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Section */}
                <div className="lg:col-span-1">
                    <div className="card sticky top-24">
                        <h2 className="text-xl font-bold mb-6 flex items-center text-gray-800">
                            {editId ? <Edit className="w-5 h-5 mr-2 text-indigo-600" /> : <Plus className="w-5 h-5 mr-2 text-indigo-600" />}
                            {editId ? 'Edit Student' : 'Add New Student'}
                        </h2>
                        <form onSubmit={handleStudentSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input type="text" required className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Student Name" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" required className="input-field" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="student@example.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                                <input type="text" required className="input-field" value={formData.course} onChange={(e) => setFormData({ ...formData, course: e.target.value })} placeholder="e.g. Computer Science" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input type="text" required className="input-field" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="1234567890" />
                            </div>
                            <div className="flex space-x-3 pt-2">
                                <button type="submit" className="flex-1 btn-primary">
                                    {editId ? 'Update' : 'Save'}
                                </button>
                                {editId && (
                                    <button type="button" onClick={() => { setEditId(null); setFormData({ name: '', email: '', course: '', phone: '' }); }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                {/* List Section */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-800">Student Directory</h2>
                            <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{students.length} Students</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {students.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                                No students found. Add one to get started.
                                            </td>
                                        </tr>
                                    ) : (
                                        students.map((student) => (
                                            <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{student.email}</div>
                                                    <div className="text-sm text-gray-500">{student.phone}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                        {student.course}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button onClick={() => handleEdit(student)} className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors">
                                                        <Edit className="w-5 h-5 inline" />
                                                    </button>
                                                    <button onClick={() => handleDelete(student._id)} className="text-red-600 hover:text-red-900 transition-colors">
                                                        <Trash2 className="w-5 h-5 inline" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
