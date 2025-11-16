import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Card, 
  Button, 
  message, 
  Tabs, 
  Table, 
  Tag, 
  Modal, 
  Form, 
  Select, 
  Upload, 
  Descriptions,
  Statistic,
  Row,
  Col,
  Space,
  Timeline,
  Progress,
  Input,
  DatePicker,
  Typography
} from 'antd';
import { 
  LogoutOutlined, 
  UserOutlined, 
  FileTextOutlined, 
  DollarOutlined,
  PlusOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  FileAddOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import moment from 'moment';

const { Header, Content } = Layout;
const { Option } = Select;
const { Text } = Typography;

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [currentApplicationId, setCurrentApplicationId] = useState(null);
  const [form] = Form.useForm();
  const [profileForm] = Form.useForm();
  const [paymentForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadUserData();
    loadApplications();
    loadPayments();
    loadPrograms();
    loadDocuments();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
      const response = await api.get('/users/profile');
      setUser(response.data);
    } catch (error) {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
    }
  };

  const loadApplications = async () => {
    try {
      const response = await api.get('/applications/my-applications');
      setApplications(response.data);
      calculateStats(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const calculateStats = (apps) => {
    setStats({
      total: apps.length,
      pending: apps.filter(a => a.application_status === 'pending').length,
      accepted: apps.filter(a => a.application_status === 'accepted').length,
      rejected: apps.filter(a => a.application_status === 'rejected').length
    });
  };

  const loadPayments = async () => {
    try {
      const response = await api.get('/payments/my-payments');
      setPayments(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const loadPrograms = async () => {
    try {
      const response = await api.get('/programs');
      setPrograms(response.data);
    } catch (error) {
      message.error('Failed to load programs');
    }
  };

  const loadDocuments = async () => {
    try {
      const response = await api.get('/documents/my-documents');
      setDocuments(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const handleNewApplication = async (values) => {
    // Check if required documents are uploaded
    const hasIdProof = documents.some(doc => doc.document_type === 'id_proof');
    const hasTranscript = documents.some(doc => doc.document_type === 'transcript');
    
    if (!hasIdProof || !hasTranscript) {
      const missingDocs = [];
      if (!hasIdProof) missingDocs.push('ID Proof');
      if (!hasTranscript) missingDocs.push('Transcript');
      
      Modal.error({
        title: 'Missing Required Documents',
        content: (
          <div>
            <p>You must upload the following documents before submitting an application:</p>
            <ul>
              {missingDocs.map(doc => (
                <li key={doc} style={{ color: 'red' }}>{doc}</li>
              ))}
            </ul>
            <p style={{ marginTop: '16px' }}>Please go to the "Documents" tab to upload these required documents first.</p>
          </div>
        ),
      });
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.post('/applications', {
        ...values,
        application_date: new Date().toISOString().split('T')[0],
        admission_year: new Date().getFullYear()
      });
      
      const applicationId = response.data.application_id;
      
      message.success('Application submitted successfully!');
      setShowApplicationModal(false);
      form.resetFields();
      loadApplications();
      
      // Prompt for payment for this specific application
      Modal.confirm({
        title: 'Payment Required',
        icon: <DollarOutlined style={{ color: '#1890ff' }} />,
        content: (
          <div>
            <p><strong>Your application has been submitted successfully!</strong></p>
            <p style={{ marginTop: '12px' }}>
              To complete the application process, you need to pay the application fee:
            </p>
            <p style={{ marginTop: '12px', fontSize: '18px', color: '#1890ff' }}>
              <strong>RM 100.00</strong>
            </p>
            <p style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
              You can pay now or later from the My Applications tab.
            </p>
          </div>
        ),
        okText: 'Pay Now',
        cancelText: 'Pay Later',
        onOk: () => {
          setCurrentApplicationId(applicationId);
          setShowPaymentModal(true);
        }
      });
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (values) => {
    setLoading(true);
    try {
      if (!values.document || !values.document.fileList || values.document.fileList.length === 0) {
        message.error('Please select a file to upload');
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append('document', values.document.fileList[0].originFileObj);
      formData.append('document_type', values.document_type);
      
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      message.success('Document uploaded successfully!');
      setShowDocumentModal(false);
      loadDocuments();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (values) => {
    setLoading(true);
    try {
      await api.put('/users/profile', values);
      message.success('Profile updated successfully!');
      setShowProfileModal(false);
      loadUserData();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (values) => {
    if (!currentApplicationId) {
      message.error('No application selected for payment');
      return;
    }
    
    setLoading(true);
    try {
      // Prepare payment details based on payment method
      let paymentDetails = {};
      
      if (values.payment_method === 'credit_card' || values.payment_method === 'debit_card') {
        paymentDetails = {
          cardholder_name: values.cardholder_name,
          card_number: '****' + values.card_number.slice(-4), // Only store last 4 digits
          expiry_date: values.expiry_date,
          // CVV is never stored
        };
      } else if (values.payment_method === 'bank_transfer') {
        paymentDetails = {
          account_holder_name: values.account_holder_name,
          bank_name: values.bank_name,
          account_number: '****' + values.account_number.slice(-4), // Only store last 4 digits
          routing_number: values.routing_number,
        };
      }

      const paymentData = {
        application_id: currentApplicationId,
        payment_type: 'application_fee',
        amount: 150.00,
        payment_method: values.payment_method,
        payment_status: 'completed',
        transaction_id: 'TXN' + Date.now() + Math.floor(Math.random() * 1000),
        payment_date: new Date().toISOString(),
        payment_details: JSON.stringify(paymentDetails)
      };

      await api.post('/payments', paymentData);
      message.success('Payment successful! Your application is now complete.');
      setShowPaymentModal(false);
      setSelectedPaymentMethod(null);
      setCurrentApplicationId(null);
      paymentForm.resetFields();
      loadPayments();
      loadApplications();
    } catch (error) {
      message.error(error.response?.data?.error || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const getStatusTag = (status) => {
    const statusConfig = {
      pending: { color: 'orange', icon: <ClockCircleOutlined /> },
      under_review: { color: 'blue', icon: <ClockCircleOutlined /> },
      accepted: { color: 'green', icon: <CheckCircleOutlined /> },
      rejected: { color: 'red', icon: <CloseCircleOutlined /> }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <Tag color={config.color} icon={config.icon}>{status?.toUpperCase()}</Tag>;
  };

  const applicationColumns = [
    {
      title: 'Program',
      dataIndex: 'program_name',
      key: 'program_name',
    },
    {
      title: 'Department',
      dataIndex: 'department_name',
      key: 'department_name',
    },
    {
      title: 'Status',
      dataIndex: 'application_status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Application Date',
      dataIndex: 'application_date',
      key: 'date',
      render: (date) => moment(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Payment Status',
      key: 'payment_status',
      render: (_, record) => {
        const payment = payments.find(p => p.application_id === record.application_id);
        if (payment && payment.payment_status === 'completed') {
          return <Tag color="success"><CheckCircleOutlined /> PAID</Tag>;
        }
        return <Tag color="error"><CloseCircleOutlined /> UNPAID</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => {
        const payment = payments.find(p => p.application_id === record.application_id);
        if (!payment || payment.payment_status !== 'completed') {
          return (
            <Button 
              type="primary" 
              size="small"
              icon={<DollarOutlined />}
              onClick={() => {
                setCurrentApplicationId(record.application_id);
                setShowPaymentModal(true);
              }}
            >
              Pay Now (RM 100)
            </Button>
          );
        }
        return <Text type="secondary">-</Text>;
      },
    },
  ];

  const paymentColumns = [
    {
      title: 'Type',
      dataIndex: 'payment_type',
      key: 'type',
      render: (type) => type?.replace('_', ' ').toUpperCase(),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `RM ${parseFloat(amount).toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'payment_status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'completed' ? 'green' : status === 'pending' ? 'orange' : 'red'}>
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Transaction ID',
      dataIndex: 'transaction_id',
      key: 'transaction_id',
    },
    {
      title: 'Date',
      dataIndex: 'payment_date',
      key: 'date',
      render: (date) => date ? moment(date).format('MMM DD, YYYY') : 'N/A',
    },
  ];

  const documentColumns = [
    {
      title: 'Document Type',
      dataIndex: 'document_type',
      key: 'type',
      render: (type) => type?.toUpperCase(),
    },
    {
      title: 'Name',
      dataIndex: 'document_name',
      key: 'name',
    },
    {
      title: 'Status',
      dataIndex: 'verification_status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Upload Date',
      dataIndex: 'upload_date',
      key: 'date',
      render: (date) => moment(date).format('MMM DD, YYYY'),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <Space>
          <h2 style={{ margin: 0, color: '#1890ff' }}>Student Portal</h2>
        </Space>
        <Space>
          <Button icon={<HomeOutlined />} onClick={() => navigate('/')}>
            Home
          </Button>
        <Button icon={<LogoutOutlined />} onClick={handleLogout}>
          Logout
        </Button>
        </Space>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f0f2f5' }}>
        {/* Welcome Card */}
        <Card style={{ marginBottom: '24px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <Row align="middle" justify="space-between">
            <Col>
              <h2 style={{ color: 'white', margin: 0 }}>Welcome back, {user?.first_name} {user?.last_name}!</h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', margin: '8px 0 0 0' }}>
                Application Number: <strong>{user?.application_number}</strong>
              </p>
            </Col>
            <Col>
              <Button 
                type="primary" 
                size="large" 
                icon={<EditOutlined />}
                onClick={() => {
                  profileForm.setFieldsValue({
                    first_name: user?.first_name,
                    last_name: user?.last_name,
                    phone_number: user?.phone_number,
                    address: user?.address,
                    city: user?.city,
                    state: user?.state,
                    country: user?.country
                  });
                  setShowProfileModal(true);
                }}
                style={{ background: 'rgba(255,255,255,0.2)', border: 'none' }}
              >
                Edit Profile
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Statistics */}
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Applications"
                value={stats.total}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Pending"
                value={stats.pending}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Accepted"
                value={stats.accepted}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Rejected"
                value={stats.rejected}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Main Content Tabs */}
        <Card>
          <Tabs defaultActiveKey="1">
            {/* Profile Tab */}
            <Tabs.TabPane 
              tab={<span><UserOutlined />Profile</span>} 
              key="1"
            >
              <Descriptions bordered column={{ xs: 1, sm: 2 }}>
                <Descriptions.Item label="Full Name">
                  {user?.first_name} {user?.last_name}
                </Descriptions.Item>
                <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
                <Descriptions.Item label="Phone">{user?.phone_number}</Descriptions.Item>
                <Descriptions.Item label="Date of Birth">
                  {user?.date_of_birth ? moment(user.date_of_birth).format('MMM DD, YYYY') : 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Address" span={2}>
                  {user?.address}, {user?.city}, {user?.state}, {user?.country}
                </Descriptions.Item>
                <Descriptions.Item label="Account Status">
                  <Tag color="green">Active</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Last Login">
                  {user?.last_login ? moment(user.last_login).format('MMM DD, YYYY HH:mm') : 'N/A'}
                </Descriptions.Item>
              </Descriptions>
            </Tabs.TabPane>

            {/* Applications Tab */}
            <Tabs.TabPane 
              tab={<span><FileTextOutlined />My Applications ({applications.length})</span>} 
              key="2"
            >
              {/* Payment Requirement Banner */}
              {/* Document Requirements Banner */}
              {(!documents.some(doc => doc.document_type === 'id_proof') || 
                !documents.some(doc => doc.document_type === 'transcript')) && (
                <Card 
                  style={{ 
                    marginBottom: '16px', 
                    background: '#fffbe6', 
                    borderColor: '#ffe58f' 
                  }}
                >
                  <Space>
                    <ClockCircleOutlined style={{ color: '#faad14', fontSize: '20px' }} />
                    <div>
                      <Text strong style={{ color: '#d48806' }}>
                        Document Requirements
                      </Text>
                      <br />
                      <Text type="secondary">
                        Before applying, you must upload: 
                        {!documents.some(doc => doc.document_type === 'id_proof') && <Tag color="warning" style={{ marginLeft: '8px' }}>ID Proof</Tag>}
                        {!documents.some(doc => doc.document_type === 'transcript') && <Tag color="warning">Transcript</Tag>}
                      </Text>
                    </div>
                  </Space>
                </Card>
              )}
              
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => setShowApplicationModal(true)}
                style={{ marginBottom: '16px' }}
              >
                New Application
              </Button>
              <Table 
                columns={applicationColumns} 
                dataSource={applications} 
                rowKey="application_id"
                scroll={{ x: true }}
              />
            </Tabs.TabPane>

            {/* Documents Tab */}
            <Tabs.TabPane 
              tab={<span><FileAddOutlined />Documents ({documents.length})</span>} 
              key="3"
            >
              {/* Required Documents Info */}
              <Card 
                style={{ 
                  marginBottom: '16px', 
                  background: '#e6f7ff', 
                  borderColor: '#91d5ff' 
                }}
              >
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Text strong style={{ color: '#0050b3' }}>
                    📋 Required Documents for Application:
                  </Text>
                  <Space size="large">
                    <Space>
                      {documents.some(doc => doc.document_type === 'id_proof') ? (
                        <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '16px' }} />
                      ) : (
                        <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: '16px' }} />
                      )}
                      <Text>ID Proof {documents.some(doc => doc.document_type === 'id_proof') ? '(Uploaded)' : '(Required)'}</Text>
                    </Space>
                    <Space>
                      {documents.some(doc => doc.document_type === 'transcript') ? (
                        <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '16px' }} />
                      ) : (
                        <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: '16px' }} />
                      )}
                      <Text>Transcript {documents.some(doc => doc.document_type === 'transcript') ? '(Uploaded)' : '(Required)'}</Text>
                    </Space>
                  </Space>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    Other documents (Certificate, Recommendation Letter, Essay) are optional but recommended.
                  </Text>
                </Space>
              </Card>
              
              <Button 
                type="primary" 
                icon={<UploadOutlined />} 
                onClick={() => setShowDocumentModal(true)}
                style={{ marginBottom: '16px' }}
              >
                Upload Document
              </Button>
              <Table 
                columns={documentColumns} 
                dataSource={documents} 
                rowKey="document_id"
                scroll={{ x: true }}
              />
            </Tabs.TabPane>

            {/* Payments Tab */}
            <Tabs.TabPane 
              tab={<span><DollarOutlined />Payments ({payments.length})</span>} 
              key="4"
            >
              <Table 
                columns={paymentColumns} 
                dataSource={payments} 
                rowKey="payment_id"
                scroll={{ x: true }}
              />
            </Tabs.TabPane>

            {/* Application Progress Tab */}
            <Tabs.TabPane 
              tab={<span><ClockCircleOutlined />Application Timeline</span>} 
              key="5"
            >
              {applications.length === 0 ? (
                <Card>
                  <p>No applications yet. Start by submitting your first application!</p>
                  <Button type="primary" onClick={() => setShowApplicationModal(true)}>
                    Submit Application
                  </Button>
                </Card>
              ) : (
                <Timeline>
                  {applications.map((app) => (
                    <Timeline.Item 
                      key={app.application_id}
                      color={
                        app.application_status === 'accepted' ? 'green' :
                        app.application_status === 'rejected' ? 'red' :
                        app.application_status === 'under_review' ? 'blue' : 'orange'
                      }
                    >
                      <Card size="small">
                        <h4>{app.program_name}</h4>
                        <p>Status: {getStatusTag(app.application_status)}</p>
                        <p>Applied: {moment(app.application_date).format('MMM DD, YYYY')}</p>
                        {app.notes && <p>Notes: {app.notes}</p>}
                  </Card>
                    </Timeline.Item>
                  ))}
                </Timeline>
              )}
            </Tabs.TabPane>
          </Tabs>
            </Card>
      </Content>

      {/* New Application Modal */}
      <Modal
        title="Submit New Application"
        open={showApplicationModal}
        onCancel={() => setShowApplicationModal(false)}
        footer={null}
        width={600}
      >
        {/* Application Requirements */}
        <Space direction="vertical" size="middle" style={{ width: '100%', marginBottom: '20px' }}>
          {/* Document Requirements Card */}
          <Card 
            size="small" 
            style={{ 
              background: documents.some(doc => doc.document_type === 'id_proof') && 
                         documents.some(doc => doc.document_type === 'transcript') 
                ? '#f6ffed' 
                : '#fff7e6',
              borderColor: documents.some(doc => doc.document_type === 'id_proof') && 
                          documents.some(doc => doc.document_type === 'transcript') 
                ? '#b7eb8f' 
                : '#ffd591'
            }}
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Text strong>Required Documents:</Text>
              <Space>
                {documents.some(doc => doc.document_type === 'id_proof') ? (
                  <Tag color="success" icon={<CheckCircleOutlined />}>ID Proof ✓</Tag>
                ) : (
                  <Tag color="warning" icon={<CloseCircleOutlined />}>ID Proof Required</Tag>
                )}
                {documents.some(doc => doc.document_type === 'transcript') ? (
                  <Tag color="success" icon={<CheckCircleOutlined />}>Transcript ✓</Tag>
                ) : (
                  <Tag color="warning" icon={<CloseCircleOutlined />}>Transcript Required</Tag>
                )}
              </Space>
              {(!documents.some(doc => doc.document_type === 'id_proof') || 
                !documents.some(doc => doc.document_type === 'transcript')) && (
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Please upload missing documents in the Documents tab.
                </Text>
              )}
            </Space>
          </Card>
        </Space>
        
        <Form form={form} onFinish={handleNewApplication} layout="vertical">
          <Form.Item
            name="program_id"
            label="Select Program"
            rules={[{ required: true, message: 'Please select a program' }]}
          >
            <Select placeholder="Choose your program" size="large">
              {programs.map((program) => (
                <Option key={program.program_id} value={program.program_id}>
                  {program.program_name} - {program.program_code}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Submit Application
              </Button>
              <Button onClick={() => setShowApplicationModal(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Document Upload Modal */}
      <Modal
        title="Upload Document"
        open={showDocumentModal}
        onCancel={() => setShowDocumentModal(false)}
        footer={null}
      >
        <Form onFinish={handleDocumentUpload} layout="vertical">
          <Form.Item
            name="document_type"
            label="Document Type"
            rules={[{ required: true, message: 'Please select document type' }]}
          >
            <Select placeholder="Select type">
              <Option value="transcript">Transcript</Option>
              <Option value="certificate">Certificate</Option>
              <Option value="id_proof">ID Proof</Option>
              <Option value="recommendation">Recommendation Letter</Option>
              <Option value="essay">Essay</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="document"
            label="Upload File"
            rules={[{ required: true, message: 'Please upload a document' }]}
            valuePropName="file"
          >
            <Upload 
              beforeUpload={() => false} 
              maxCount={1}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              listType="text"
            >
              <Button icon={<UploadOutlined />}>Select File (PDF, DOC, JPG, PNG - Max 5MB)</Button>
            </Upload>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Upload
              </Button>
              <Button onClick={() => setShowDocumentModal(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Profile Edit Modal */}
      <Modal
        title="Edit Profile"
        open={showProfileModal}
        onCancel={() => setShowProfileModal(false)}
        footer={null}
        width={600}
      >
        <Form form={profileForm} onFinish={handleUpdateProfile} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="first_name" label="First Name">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="last_name" label="Last Name">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="phone_number" label="Phone Number">
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="city" label="City">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="state" label="State">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="country" label="Country">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Update Profile
              </Button>
              <Button onClick={() => setShowProfileModal(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Payment Modal */}
      <Modal
        title="Pay Application Fee"
        open={showPaymentModal}
        onCancel={() => {
          setShowPaymentModal(false);
          setSelectedPaymentMethod(null);
          setCurrentApplicationId(null);
          paymentForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Card 
          style={{ 
            marginBottom: '20px', 
            background: '#f0f5ff', 
            borderColor: '#adc6ff' 
          }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text strong style={{ fontSize: '18px', color: '#1890ff' }}>
              Application Fee Payment
            </Text>
            <Text style={{ fontSize: '24px' }}>
              Amount: <strong style={{ color: '#52c41a' }}>RM 150.00</strong>
            </Text>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              This fee is required for each application you submit.
            </Text>
          </Space>
        </Card>

        <Form 
          form={paymentForm} 
          onFinish={handlePayment} 
          layout="vertical"
          onValuesChange={(changedValues) => {
            if (changedValues.payment_method) {
              setSelectedPaymentMethod(changedValues.payment_method);
            }
          }}
        >
          <Form.Item
            name="payment_method"
            label="Select Payment Method"
            rules={[{ required: true, message: 'Please select a payment method' }]}
          >
            <Select size="large" placeholder="Choose payment method">
              <Option value="credit_card">
                <Space>
                  <DollarOutlined />
                  Credit Card
                </Space>
              </Option>
              <Option value="debit_card">
                <Space>
                  <DollarOutlined />
                  Debit Card
                </Space>
              </Option>
              <Option value="bank_transfer">
                <Space>
                  <DollarOutlined />
                  Bank Transfer
                </Space>
              </Option>
            </Select>
          </Form.Item>

          {/* Credit/Debit Card Fields */}
          {(selectedPaymentMethod === 'credit_card' || selectedPaymentMethod === 'debit_card') && (
            <Card size="small" style={{ marginBottom: '16px', background: '#f0f5ff', borderColor: '#adc6ff' }}>
              <Text strong style={{ marginBottom: '12px', display: 'block' }}>
                💳 Card Information
              </Text>
              
              <Form.Item
                name="cardholder_name"
                label="Cardholder Name"
                rules={[{ required: true, message: 'Please enter cardholder name' }]}
              >
                <Input placeholder="John Doe" size="large" />
              </Form.Item>

              <Form.Item
                name="card_number"
                label="Card Number"
                rules={[
                  { required: true, message: 'Please enter card number' },
                  { pattern: /^\d{16}$/, message: 'Card number must be 16 digits' }
                ]}
              >
                <Input 
                  placeholder="1234 5678 9012 3456" 
                  maxLength={16}
                  size="large"
                />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="expiry_date"
                    label="Expiry Date (MM/YY)"
                    rules={[
                      { required: true, message: 'Please enter expiry date' },
                      { pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'Format: MM/YY' }
                    ]}
                  >
                    <Input placeholder="12/25" maxLength={5} size="large" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="cvv"
                    label="CVV"
                    rules={[
                      { required: true, message: 'Please enter CVV' },
                      { pattern: /^\d{3,4}$/, message: 'CVV must be 3-4 digits' }
                    ]}
                  >
                    <Input placeholder="123" maxLength={4} type="password" size="large" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          )}

          {/* Bank Transfer Fields */}
          {selectedPaymentMethod === 'bank_transfer' && (
            <Card size="small" style={{ marginBottom: '16px', background: '#f0f5ff', borderColor: '#adc6ff' }}>
              <Text strong style={{ marginBottom: '12px', display: 'block' }}>
                🏦 Bank Transfer Information
              </Text>
              
              <Form.Item
                name="account_holder_name"
                label="Account Holder Name"
                rules={[{ required: true, message: 'Please enter account holder name' }]}
              >
                <Input placeholder="John Doe" size="large" />
              </Form.Item>

              <Form.Item
                name="bank_name"
                label="Bank Name"
                rules={[{ required: true, message: 'Please enter bank name' }]}
              >
                <Input placeholder="Bank of America" size="large" />
              </Form.Item>

              <Form.Item
                name="account_number"
                label="Account Number"
                rules={[
                  { required: true, message: 'Please enter account number' },
                  { pattern: /^\d{8,17}$/, message: 'Account number must be 8-17 digits' }
                ]}
              >
                <Input placeholder="123456789012" maxLength={17} size="large" />
              </Form.Item>

              <Form.Item
                name="routing_number"
                label="Routing Number"
                rules={[
                  { required: true, message: 'Please enter routing number' },
                  { pattern: /^\d{9}$/, message: 'Routing number must be 9 digits' }
                ]}
              >
                <Input placeholder="021000021" maxLength={9} size="large" />
              </Form.Item>
            </Card>
          )}

          <Card size="small" style={{ marginBottom: '16px', background: '#fffbe6' }}>
            <Space direction="vertical" size="small">
              <Text strong>⚠️ Important Notes:</Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                • Only Card and Bank Transfer methods are accepted
              </Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                • Payment will be processed immediately
              </Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                • After successful payment, you can submit your application
              </Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                • Payment is non-refundable
              </Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                • All payment information is encrypted and secure
              </Text>
            </Space>
          </Card>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Button onClick={() => {
                setShowPaymentModal(false);
                setSelectedPaymentMethod(null);
                paymentForm.resetFields();
              }}>
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                size="large"
                icon={<DollarOutlined />}
                disabled={!selectedPaymentMethod}
              >
                Pay RM 150.00
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default UserDashboard;
