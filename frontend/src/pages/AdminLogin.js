import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const AdminLogin = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/admin/login', values);
      localStorage.setItem('token', response.data.token);
      const adminUser = { ...response.data.admin, role: 'admin' };
      localStorage.setItem('user', JSON.stringify(adminUser));
      message.success('Admin login successful!');
      navigate('/admin/dashboard');
    } catch (error) {
      message.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Card title="Admin Login" className="login-form">
        <Form name="admin-login" onFinish={onFinish} autoComplete="off">
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Please input your username!' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Admin Username" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Log in as Admin
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center' }}>
            <Link to="/">← Back to Home</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default AdminLogin;
