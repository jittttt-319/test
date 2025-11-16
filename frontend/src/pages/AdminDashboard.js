import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Button, 
  Card, 
  Table, 
  Tag, 
  message, 
  Tabs,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Statistic,
  Row,
  Col,
  Descriptions,
  Badge,
  Dropdown,
  Menu
} from 'antd';
import { 
  LogoutOutlined,
  UserOutlined,
  FileTextOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  BookOutlined,
  DashboardOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
  FileAddOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import moment from 'moment';

const { Header, Content } = Layout;
const { Option } = Select;
const { TextArea } = Input;

const AdminDashboard = () => {
  const [admin, setAdmin] = useState(null);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [payments, setPayments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    totalUsers: 0,
    totalRevenue: 0
  });
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [showFacultyModal, setShowFacultyModal] = useState(false);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeData = async () => {
      loadAdminData();
      // Load payments and applications together
      const paymentsData = await loadPayments();
      await loadApplications(paymentsData);
      loadUsers();
      loadPrograms();
      loadFaculties();
      loadDepartments();
      loadStaff();
      loadDocuments();
    };
    initializeData();
  }, []);

  // Set form values when Faculty modal opens in edit mode
  useEffect(() => {
    if (showFacultyModal && editMode && selectedItem) {
      form.setFieldsValue({
        faculty_name: selectedItem.faculty_name,
        faculty_code: selectedItem.faculty_code,
        dean_name: selectedItem.dean_name,
        contact_email: selectedItem.contact_email,
        contact_phone: selectedItem.contact_phone,
        building_location: selectedItem.building_location
      });
    } else if (showFacultyModal && !editMode) {
      form.resetFields();
    }
  }, [showFacultyModal, editMode, selectedItem, form]);

  // Set form values when Department modal opens in edit mode
  useEffect(() => {
    if (showDepartmentModal && editMode && selectedItem) {
      form.setFieldsValue({
        department_name: selectedItem.department_name,
        department_code: selectedItem.department_code,
        contact_email: selectedItem.contact_email,
        contact_phone: selectedItem.contact_phone,
        office_location: selectedItem.office_location,
        description: selectedItem.description
      });
    } else if (showDepartmentModal && !editMode) {
      form.resetFields();
    }
  }, [showDepartmentModal, editMode, selectedItem, form]);

  // Set form values when Program modal opens in edit mode
  useEffect(() => {
    if (showProgramModal && editMode && selectedItem) {
      form.setFieldsValue({
        program_name: selectedItem.program_name,
        program_code: selectedItem.program_code,
        faculty_id: selectedItem.faculty_id,
        degree_level: selectedItem.degree_level,
        duration_years: selectedItem.duration_years,
        description: selectedItem.description
      });
    } else if (showProgramModal && !editMode) {
      form.resetFields();
    }
  }, [showProgramModal, editMode, selectedItem, form]);

  const loadAdminData = () => {
    const adminData = JSON.parse(localStorage.getItem('user'));
    setAdmin(adminData);
  };

  const loadApplications = async (paymentsData = null) => {
    try {
      const response = await api.get('/applications');
      // Use passed paymentsData or current state
      const currentPayments = paymentsData || payments;
      
      // Only show applications that have been paid
      const paidApplications = response.data.filter(app => {
        const payment = currentPayments.find(p => p.application_id === app.application_id && p.payment_status === 'completed');
        return payment !== undefined;
      });
      setApplications(paidApplications);
      calculateStats(paidApplications);
    } catch (error) {
      // Silent error handling
    }
  };

  const calculateStats = (apps) => {
    setStats(prev => ({
      ...prev,
      totalApplications: apps.length,
      pending: apps.filter(a => a.application_status === 'pending').length,
      accepted: apps.filter(a => a.application_status === 'accepted').length,
      rejected: apps.filter(a => a.application_status === 'rejected').length
    }));
  };

  const loadUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
      setStats(prev => ({ ...prev, totalUsers: response.data.length }));
    } catch (error) {
      // Silent error handling
    }
  };

  const loadPrograms = async () => {
    try {
      const response = await api.get('/programs');
      setPrograms(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const loadFaculties = async () => {
    try {
      const response = await api.get('/faculties');
      setFaculties(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const loadDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const loadStaff = async () => {
    try {
      const response = await api.get('/staff');
      setStaff(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const loadPayments = async () => {
    try {
      const response = await api.get('/payments');
      setPayments(response.data);
      const totalRevenue = response.data
        .filter(p => p.payment_status === 'completed')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0);
      setStats(prev => ({ ...prev, totalRevenue }));
      return response.data; // Return payments data for immediate use
    } catch (error) {
      // Silent error handling
      return []; // Return empty array on error
    }
  };

  const loadDocuments = async () => {
    try {
      const response = await api.get('/documents');
      setDocuments(response.data);
    } catch (error) {
      // Silent error handling
    }
  };

  const handleUpdateApplicationStatus = async (values) => {
    setLoading(true);
    try {
      await api.put(`/applications/${selectedApplication.application_id}/status`, values);
      message.success('Application status updated successfully!');
      setShowReviewModal(false);
      loadApplications();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to update application');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdateProgram = async (values) => {
    setLoading(true);
    try {
      if (editMode && selectedItem) {
        await api.put(`/programs/${selectedItem.program_id}`, values);
        message.success('Program updated successfully!');
      } else {
        await api.post('/programs', values);
        message.success('Program created successfully!');
      }
      setShowProgramModal(false);
      setEditMode(false);
      setSelectedItem(null);
      form.resetFields();
      loadPrograms();
    } catch (error) {
      message.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdateFaculty = async (values) => {
    setLoading(true);
    try {
      if (editMode && selectedItem) {
        await api.put(`/faculties/${selectedItem.faculty_id}`, values);
        message.success('Faculty updated successfully!');
      } else {
        await api.post('/faculties', values);
        message.success('Faculty created successfully!');
      }
      setShowFacultyModal(false);
      setEditMode(false);
      setSelectedItem(null);
      form.resetFields();
      loadFaculties();
    } catch (error) {
      message.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFaculty = async (facultyId) => {
    Modal.confirm({
      title: 'Delete Faculty?',
      content: 'This will remove this faculty from the system. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/faculties/${facultyId}`);
          message.success('Faculty deleted successfully!');
          loadFaculties();
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete faculty');
        }
      }
    });
  };

  // Department CRUD Handlers
  const handleCreateOrUpdateDepartment = async (values) => {
    setLoading(true);
    try {
      if (editMode && selectedItem) {
        await api.put(`/departments/${selectedItem.department_id}`, values);
        message.success('Department updated successfully!');
      } else {
        await api.post('/departments', values);
        message.success('Department created successfully!');
      }
      setShowDepartmentModal(false);
      setEditMode(false);
      setSelectedItem(null);
      form.resetFields();
      loadDepartments();
    } catch (error) {
      message.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDepartment = async (departmentId) => {
    Modal.confirm({
      title: 'Delete Department?',
      content: 'This will remove this department from the system. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/departments/${departmentId}`);
          message.success('Department deleted successfully!');
          loadDepartments();
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete department');
        }
      }
    });
  };

  const handleDeleteProgram = async (programId) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this program?',
      content: 'This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/programs/${programId}`);
          message.success('Program deleted successfully!');
          loadPrograms();
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete program');
        }
      }
    });
  };

  const handleDeleteApplication = async (applicationId) => {
    Modal.confirm({
      title: 'Delete Application?',
      content: 'This will permanently delete this application. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/applications/${applicationId}`);
          message.success('Application deleted successfully!');
          const paymentsData = await loadPayments();
          await loadApplications(paymentsData);
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete application');
        }
      }
    });
  };

  const handleDeleteUser = async (userId) => {
    Modal.confirm({
      title: 'Delete User?',
      content: 'This will permanently delete this user and all related data. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/users/${userId}`);
          message.success('User deleted successfully!');
          loadUsers();
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete user');
        }
      }
    });
  };

  const handleDeletePayment = async (paymentId) => {
    Modal.confirm({
      title: 'Delete Payment?',
      content: 'This will permanently delete this payment record. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/payments/${paymentId}`);
          message.success('Payment deleted successfully!');
          const paymentsData = await loadPayments();
          await loadApplications(paymentsData);
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete payment');
        }
      }
    });
  };

  const handleDeleteDocument = async (documentId) => {
    Modal.confirm({
      title: 'Delete Document?',
      content: 'This will permanently delete this document. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/documents/${documentId}`);
          message.success('Document deleted successfully!');
          loadDocuments();
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete document');
        }
      }
    });
  };

  const handleVerifyDocument = async (documentId, status) => {
    try {
      await api.put(`/documents/${documentId}/verify`, { verification_status: status });
      message.success('Document verification updated!');
      loadDocuments();
    } catch (error) {
      message.error(error.response?.data?.error || 'Failed to verify document');
    }
  };

  const handleDownloadDocument = async (documentId) => {
    try {
      const token = localStorage.getItem('token');
      window.open(`http://localhost:5000/api/documents/download/${documentId}?token=${token}`, '_blank');
    } catch (error) {
      message.error('Failed to download document');
    }
  };

  const handleViewDocumentDetails = (document) => {
    setSelectedDocument(document);
    setShowDocumentModal(true);
  };

  // Staff CRUD Handlers
  const handleCreateOrUpdateStaff = async (values) => {
    setLoading(true);
    try {
      if (editMode && selectedItem) {
        await api.put(`/staff/${selectedItem.staff_id}`, values);
        message.success('Staff member updated successfully!');
      } else {
        await api.post('/staff', values);
        message.success('Staff member created successfully!');
      }
      setShowStaffModal(false);
      setEditMode(false);
      setSelectedItem(null);
      form.resetFields();
      loadStaff();
    } catch (error) {
      message.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStaff = async (staffId) => {
    Modal.confirm({
      title: 'Delete Staff Member?',
      content: 'This will remove this staff member from the system. This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await api.delete(`/staff/${staffId}`);
          message.success('Staff member deleted successfully!');
          loadStaff();
        } catch (error) {
          message.error(error.response?.data?.error || 'Failed to delete staff member');
        }
      }
    });
  };

  const getFileExtension = (filename) => {
    return filename?.split('.').pop()?.toLowerCase() || '';
  };

  const renderDocumentViewer = (document) => {
    if (!document) return null;
    
    const token = localStorage.getItem('token');
    const viewUrl = `http://localhost:5000/api/documents/view/${document.document_id}?token=${token}`;
    const ext = getFileExtension(document.document_name);
    
    // For PDF files
    if (ext === 'pdf') {
      return (
        <div style={{ width: '100%', height: '600px', marginTop: '20px' }}>
          <iframe
            src={viewUrl}
            width="100%"
            height="100%"
            style={{ border: '1px solid #d9d9d9', borderRadius: '4px' }}
            title="Document Viewer"
          />
        </div>
      );
    }
    
    // For image files
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
      return (
        <div style={{ width: '100%', marginTop: '20px', textAlign: 'center' }}>
          <img 
            src={viewUrl} 
            alt={document.document_name}
            style={{ maxWidth: '100%', maxHeight: '600px', border: '1px solid #d9d9d9', borderRadius: '4px' }}
          />
        </div>
      );
    }
    
    // For DOC/DOCX files (can't be previewed in browser)
    if (['doc', 'docx'].includes(ext)) {
      return (
        <Card style={{ marginTop: '20px', textAlign: 'center', background: '#f0f2f5' }}>
          <Space direction="vertical" size="large">
            <FileTextOutlined style={{ fontSize: '64px', color: '#1890ff' }} />
            <div>
              <p><strong>{document.document_name}</strong></p>
              <p style={{ color: '#8c8c8c' }}>Word documents cannot be previewed in browser</p>
            </div>
            <Button 
              type="primary" 
              icon={<EyeOutlined />}
              size="large"
              onClick={() => handleDownloadDocument(document.document_id)}
            >
              Download to View
            </Button>
          </Space>
        </Card>
      );
    }
    
    return null;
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
      rejected: { color: 'red', icon: <CloseCircleOutlined /> },
      verified: { color: 'green', icon: <CheckCircleOutlined /> },
      completed: { color: 'green', icon: <CheckCircleOutlined /> },
      failed: { color: 'red', icon: <CloseCircleOutlined /> }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <Tag color={config.color} icon={config.icon}>{status?.toUpperCase()}</Tag>;
  };

  const applicationColumns = [
    {
      title: 'ID',
      dataIndex: 'application_id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Student',
      key: 'student',
      render: (record) => (
        <div>
          <div>{record.first_name} {record.last_name}</div>
          <div style={{ fontSize: '12px', color: '#999' }}>{record.email}</div>
        </div>
      ),
    },
    {
      title: 'Program',
      dataIndex: 'program_name',
      key: 'program',
    },
    {
      title: 'Department',
      dataIndex: 'department_name',
      key: 'department',
    },
    {
      title: 'Payment',
      key: 'payment',
      render: (_, record) => {
        const payment = payments.find(p => p.application_id === record.application_id && p.payment_status === 'completed');
        return payment ? (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            PAID - RM {parseFloat(payment.amount).toFixed(2)}
          </Tag>
        ) : (
          <Tag color="error" icon={<CloseCircleOutlined />}>UNPAID</Tag>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'application_status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Date',
      dataIndex: 'application_date',
      key: 'date',
      render: (date) => moment(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedApplication(record);
              setShowReviewModal(true);
            }}
          >
            Review
          </Button>
          <Button 
            type="link" 
            danger 
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteApplication(record.application_id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  const userColumns = [
    {
      title: 'User ID',
      dataIndex: 'user_id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Name',
      key: 'name',
      render: (record) => `${record.first_name} ${record.last_name}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone_number',
      key: 'phone',
    },
    {
      title: 'Application Number',
      dataIndex: 'application_number',
      key: 'app_number',
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'status',
      render: (active) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? 'ACTIVE' : 'INACTIVE'}
        </Tag>
      ),
    },
    {
      title: 'Registered',
      dataIndex: 'created_at',
      key: 'created',
      render: (date) => moment(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button 
          type="link" 
          danger 
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteUser(record.user_id)}
        >
          Delete
        </Button>
      ),
    },
  ];

  const programColumns = [
    {
      title: 'Code',
      dataIndex: 'program_code',
      key: 'code',
    },
    {
      title: 'Program Name',
      dataIndex: 'program_name',
      key: 'name',
    },
    {
      title: 'Faculty',
      dataIndex: 'faculty_name',
      key: 'faculty',
    },
    {
      title: 'Level',
      dataIndex: 'degree_level',
      key: 'level',
      render: (level) => <Tag>{level?.toUpperCase()}</Tag>,
    },
    {
      title: 'Duration',
      dataIndex: 'duration_years',
      key: 'duration',
      render: (years) => `${years} years`,
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'status',
      render: (active) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? 'ACTIVE' : 'INACTIVE'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => {
              form.resetFields();
              setSelectedItem(record);
              setEditMode(true);
              setShowProgramModal(true);
            }}
          >
            Edit
          </Button>
          <Button 
            type="link" 
            danger 
            icon={<DeleteOutlined />} 
            size="small"
            onClick={() => handleDeleteProgram(record.program_id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  const staffColumns = [
    {
      title: 'Name',
      key: 'name',
      render: (record) => `${record.first_name} ${record.last_name}`,
    },
    {
      title: 'Faculty',
      dataIndex: 'faculty_name',
      key: 'faculty',
    },
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
    },
    {
      title: 'Specialization',
      dataIndex: 'specialization',
      key: 'specialization',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone_number',
      key: 'phone',
    },
    {
      title: 'Office',
      dataIndex: 'office_location',
      key: 'office',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => {
              setSelectedItem(record);
              setEditMode(true);
              // Explicitly set form values
              form.setFieldsValue({
                first_name: record.first_name,
                last_name: record.last_name,
                faculty_id: record.faculty_id,
                position: record.position,
                specialization: record.specialization,
                email: record.email,
                phone_number: record.phone_number,
                office_location: record.office_location,
                hire_date: record.hire_date ? record.hire_date.split('T')[0] : null
              });
              setShowStaffModal(true);
            }}
          >
            Edit
          </Button>
          <Button 
            type="link" 
            danger 
            icon={<DeleteOutlined />} 
            size="small"
            onClick={() => handleDeleteStaff(record.staff_id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  const paymentColumns = [
    {
      title: 'Payment ID',
      dataIndex: 'payment_id',
      key: 'id',
    },
    {
      title: 'Application ID',
      dataIndex: 'application_id',
      key: 'app_id',
      render: (appId) => appId || 'N/A',
    },
    {
      title: 'User',
      key: 'user',
      render: (record) => record.first_name && `${record.first_name} ${record.last_name}`,
    },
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
      title: 'Method',
      dataIndex: 'payment_method',
      key: 'method',
      render: (method) => method?.replace('_', ' ').toUpperCase(),
    },
    {
      title: 'Status',
      dataIndex: 'payment_status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Transaction ID',
      dataIndex: 'transaction_id',
      key: 'transaction',
    },
    {
      title: 'Date',
      dataIndex: 'payment_date',
      key: 'date',
      render: (date) => date ? moment(date).format('MMM DD, YYYY') : 'N/A',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button 
          type="link" 
          danger 
          icon={<DeleteOutlined />}
          onClick={() => handleDeletePayment(record.payment_id)}
        >
          Delete
        </Button>
      ),
    },
  ];

  const documentColumns = [
    {
      title: 'User',
      key: 'user',
      render: (record) => record.first_name && `${record.first_name} ${record.last_name}`,
    },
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
      title: 'Size',
      dataIndex: 'file_size_kb',
      key: 'size',
      render: (size) => size ? `${size} KB` : 'N/A',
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
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            type="link" 
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDocumentDetails(record)}
          >
            View
          </Button>
          <Button 
            type="link" 
            size="small"
            onClick={() => handleVerifyDocument(record.document_id, 'verified')}
          >
            Verify
          </Button>
          <Button 
            type="link" 
            danger 
            size="small"
            onClick={() => handleVerifyDocument(record.document_id, 'rejected')}
          >
            Reject
          </Button>
          <Button 
            type="link" 
            danger 
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteDocument(record.document_id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: '#001529', 
        padding: '0 24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <Space>
          <h2 style={{ margin: 0, color: 'white' }}>
            <DashboardOutlined /> Admin Portal
          </h2>
        </Space>
        <Space>
          <span style={{ color: 'white' }}>
            Welcome, {admin?.first_name} {admin?.last_name}
          </span>
          <Button type="primary" icon={<LogoutOutlined />} onClick={handleLogout}>
          Logout
        </Button>
        </Space>
      </Header>
      
      <Content style={{ padding: '24px', background: '#f0f2f5' }}>
        {/* Statistics Cards */}
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Applications"
                value={stats.totalApplications}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Pending Review"
                value={stats.pending}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Users"
                value={stats.totalUsers}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Revenue"
                value={stats.totalRevenue}
                prefix="RM"
                precision={2}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Main Content Tabs */}
        <Card>
          <Tabs defaultActiveKey="1">
            {/* Applications Management */}
            <Tabs.TabPane 
              tab={
                <span>
                  <FileTextOutlined />
                  Applications
                  <Badge count={stats.pending} style={{ marginLeft: '8px' }} />
                </span>
              } 
              key="1"
            >
          <Table 
                columns={applicationColumns} 
            dataSource={applications} 
            rowKey="application_id"
                scroll={{ x: true }}
            pagination={{ pageSize: 10 }}
          />
            </Tabs.TabPane>

            {/* Users Management */}
            <Tabs.TabPane 
              tab={<span><UserOutlined />Users ({users.length})</span>} 
              key="2"
            >
              <Table 
                columns={userColumns} 
                dataSource={users} 
                rowKey="user_id"
                scroll={{ x: true }}
                pagination={{ pageSize: 10 }}
              />
            </Tabs.TabPane>

            {/* Programs Management */}
            <Tabs.TabPane 
              tab={<span><BookOutlined />Programs ({programs.length})</span>} 
              key="3"
            >
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => {
                  setEditMode(false);
                  setSelectedItem(null);
                  form.resetFields();
                  setShowProgramModal(true);
                }}
                style={{ marginBottom: '16px' }}
              >
                Add New Program
              </Button>
              <Table 
                columns={programColumns} 
                dataSource={programs} 
                rowKey="program_id"
                scroll={{ x: true }}
                pagination={{ pageSize: 10 }}
              />
            </Tabs.TabPane>

            {/* Faculties */}
            <Tabs.TabPane 
              tab={<span><TeamOutlined />Faculties ({faculties.length})</span>} 
              key="4"
            >
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => {
                  setEditMode(false);
                  setSelectedItem(null);
                  form.resetFields();
                  setShowFacultyModal(true);
                }}
                style={{ marginBottom: '16px' }}
              >
                Add New Faculty
              </Button>
              <Row gutter={[16, 16]}>
                {faculties.map((faculty) => (
                  <Col xs={24} sm={12} md={8} key={faculty.faculty_id}>
                    <Card
                      title={faculty.faculty_name}
                      extra={<Tag color="blue">{faculty.faculty_code}</Tag>}
                      actions={[
                        <Button 
                          type="link" 
                          icon={<EditOutlined />}
                          onClick={() => {
                            form.resetFields();
                            setSelectedItem(faculty);
                            setEditMode(true);
                            setShowFacultyModal(true);
                          }}
                        >
                          Edit
                        </Button>,
                        <Button 
                          type="link" 
                          danger 
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteFaculty(faculty.faculty_id)}
                        >
                          Delete
                        </Button>
                      ]}
                    >
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="Dean">
                          {faculty.dean_name}
                        </Descriptions.Item>
                        <Descriptions.Item label="Email">
                          {faculty.contact_email}
                        </Descriptions.Item>
                        <Descriptions.Item label="Phone">
                          {faculty.contact_phone}
                        </Descriptions.Item>
                        <Descriptions.Item label="Location">
                          {faculty.building_location}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tabs.TabPane>

            {/* Service Departments */}
            <Tabs.TabPane 
              tab={<span><TeamOutlined />Service Departments ({departments.length})</span>} 
              key="5"
            >
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => {
                  setEditMode(false);
                  setSelectedItem(null);
                  form.resetFields();
                  setShowDepartmentModal(true);
                }}
                style={{ marginBottom: '16px' }}
              >
                Add New Department
              </Button>
              <Row gutter={[16, 16]}>
                {departments.map((dept) => (
                  <Col xs={24} sm={12} md={8} key={dept.department_id}>
                    <Card
                      title={dept.department_name}
                      extra={<Tag color="blue">{dept.department_code}</Tag>}
                      actions={[
                        <Button 
                          type="link" 
                          icon={<EditOutlined />}
                          onClick={() => {
                            form.resetFields();
                            setSelectedItem(dept);
                            setEditMode(true);
                            setShowDepartmentModal(true);
                          }}
                        >
                          Edit
                        </Button>,
                        <Button 
                          type="link" 
                          danger 
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteDepartment(dept.department_id)}
                        >
                          Delete
                        </Button>
                      ]}
                    >
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="Email">
                          {dept.contact_email}
                        </Descriptions.Item>
                        <Descriptions.Item label="Phone">
                          {dept.contact_phone}
                        </Descriptions.Item>
                        <Descriptions.Item label="Location">
                          {dept.office_location}
                        </Descriptions.Item>
                        <Descriptions.Item label="Description">
                          {dept.description}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tabs.TabPane>

            {/* Staff Management */}
            <Tabs.TabPane 
              tab={<span><TeamOutlined />Staff ({staff.length})</span>} 
              key="6"
            >
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => {
                  setEditMode(false);
                  setSelectedItem(null);
                  form.resetFields();
                  setShowStaffModal(true);
                }}
                style={{ marginBottom: '16px' }}
              >
                Add New Staff
              </Button>
              <Table 
                columns={staffColumns} 
                dataSource={staff} 
                rowKey="staff_id"
                scroll={{ x: true }}
                pagination={{ pageSize: 10 }}
              />
            </Tabs.TabPane>

            {/* Payments */}
            <Tabs.TabPane 
              tab={<span><DollarOutlined />Payments ({payments.length})</span>} 
              key="7"
            >
              <Table 
                columns={paymentColumns} 
                dataSource={payments} 
                rowKey="payment_id"
                scroll={{ x: true }}
                pagination={{ pageSize: 10 }}
              />
            </Tabs.TabPane>

            {/* Documents Verification */}
            <Tabs.TabPane 
              tab={
                <span>
                  <FileAddOutlined />
                  Documents
                  <Badge 
                    count={documents.filter(d => d.verification_status === 'pending').length} 
                    style={{ marginLeft: '8px' }} 
                  />
                </span>
              } 
              key="8"
            >
              <Table 
                columns={documentColumns} 
                dataSource={documents} 
                rowKey="document_id"
                scroll={{ x: true }}
                pagination={{ pageSize: 10 }}
              />
            </Tabs.TabPane>
          </Tabs>
        </Card>
      </Content>

      {/* Application Review Modal */}
      <Modal
        title="Review Application"
        open={showReviewModal}
        onCancel={() => setShowReviewModal(false)}
        footer={null}
        width={700}
      >
        {selectedApplication && (
          <>
            <Descriptions bordered column={2} style={{ marginBottom: '24px' }}>
              <Descriptions.Item label="Student Name" span={2}>
                {selectedApplication.first_name} {selectedApplication.last_name}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedApplication.email}
              </Descriptions.Item>
              <Descriptions.Item label="Phone">
                {selectedApplication.phone_number}
              </Descriptions.Item>
              <Descriptions.Item label="Program">
                {selectedApplication.program_name}
              </Descriptions.Item>
              <Descriptions.Item label="Department">
                {selectedApplication.department_name}
              </Descriptions.Item>
              <Descriptions.Item label="Application Date">
                {moment(selectedApplication.application_date).format('MMM DD, YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Current Status">
                {getStatusTag(selectedApplication.application_status)}
              </Descriptions.Item>
            </Descriptions>

            <Form onFinish={handleUpdateApplicationStatus} layout="vertical">
              <Form.Item
                name="application_status"
                label="Update Status"
                rules={[{ required: true, message: 'Please select a status' }]}
              >
                <Select size="large">
                  <Option value="pending">Pending</Option>
                  <Option value="under_review">Under Review</Option>
                  <Option value="accepted">Accepted</Option>
                  <Option value="rejected">Rejected</Option>
                </Select>
              </Form.Item>

              <Form.Item name="notes" label="Notes">
                <TextArea rows={4} placeholder="Add notes about this application..." />
              </Form.Item>

              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading}>
                    Update Application
                  </Button>
                  <Button onClick={() => setShowReviewModal(false)}>
                    Cancel
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>

      {/* Add/Edit Program Modal */}
      <Modal
        title={editMode ? 'Edit Program' : 'Add New Program'}
        open={showProgramModal}
        onCancel={() => {
          setShowProgramModal(false);
          setEditMode(false);
          setSelectedItem(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form form={form} onFinish={handleCreateOrUpdateProgram} layout="vertical">
          <Form.Item
            name="program_name"
            label="Program Name"
            rules={[{ required: true, message: 'Please enter program name' }]}
          >
            <Input size="large" placeholder="Bachelor of Computer Science" />
          </Form.Item>

          <Form.Item
            name="program_code"
            label="Program Code"
            rules={[{ required: true, message: 'Please enter program code' }]}
          >
            <Input size="large" placeholder="BCS" />
          </Form.Item>

          <Form.Item
            name="faculty_id"
            label="Faculty"
            rules={[{ required: true, message: 'Please select faculty' }]}
          >
            <Select size="large" placeholder="Select faculty">
              {faculties.map((faculty) => (
                <Option key={faculty.faculty_id} value={faculty.faculty_id}>
                  {faculty.faculty_name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="degree_level"
            label="Degree Level"
            rules={[{ required: true, message: 'Please select degree level' }]}
          >
            <Select size="large">
              <Option value="undergraduate">Undergraduate</Option>
              <Option value="graduate">Graduate</Option>
              <Option value="doctoral">Doctoral</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="duration_years"
            label="Duration (Years)"
            rules={[{ required: true, message: 'Please enter duration' }]}
          >
            <Input type="number" size="large" placeholder="4" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Program description..." />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editMode ? 'Update' : 'Create'} Program
              </Button>
              <Button onClick={() => {
                setShowProgramModal(false);
                setEditMode(false);
                setSelectedItem(null);
                form.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add/Edit Faculty Modal */}
      <Modal
        title={editMode ? 'Edit Faculty' : 'Add New Faculty'}
        open={showFacultyModal}
        onCancel={() => {
          setShowFacultyModal(false);
          setEditMode(false);
          setSelectedItem(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form form={form} onFinish={handleCreateOrUpdateFaculty} layout="vertical">
          <Form.Item
            name="faculty_name"
            label="Faculty Name"
            rules={[{ required: true, message: 'Please enter faculty name' }]}
          >
            <Input size="large" placeholder="Faculty of Computing and Information Technology" />
          </Form.Item>

          <Form.Item
            name="faculty_code"
            label="Faculty Code"
            rules={[{ required: true, message: 'Please enter faculty code' }]}
          >
            <Input size="large" placeholder="FCIT" />
          </Form.Item>

          <Form.Item name="dean_name" label="Dean Name">
            <Input size="large" placeholder="Prof. Dr. Ahmad bin Hassan" />
          </Form.Item>

          <Form.Item name="contact_email" label="Contact Email">
            <Input size="large" type="email" placeholder="fcit@university.edu.my" />
          </Form.Item>

          <Form.Item name="contact_phone" label="Contact Phone">
            <Input size="large" placeholder="+60-3-555-0101" />
          </Form.Item>

          <Form.Item name="building_location" label="Building Location">
            <Input size="large" placeholder="Block A" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editMode ? 'Update' : 'Create'} Faculty
              </Button>
              <Button onClick={() => {
                setShowFacultyModal(false);
                setEditMode(false);
                setSelectedItem(null);
                form.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add/Edit Department Modal */}
      <Modal
        title={editMode ? 'Edit Department' : 'Add New Department'}
        open={showDepartmentModal}
        onCancel={() => {
          setShowDepartmentModal(false);
          setEditMode(false);
          setSelectedItem(null);
          form.resetFields();
        }}
        afterOpenChange={(open) => {
          if (open && editMode && selectedItem) {
            // Set form values when modal is fully open
            form.setFieldsValue({
              department_name: selectedItem.department_name,
              department_code: selectedItem.department_code,
              contact_email: selectedItem.contact_email,
              contact_phone: selectedItem.contact_phone,
              office_location: selectedItem.office_location,
              description: selectedItem.description
            });
          } else if (open && !editMode) {
            form.resetFields();
          }
        }}
        footer={null}
        width={600}
      >
        <Form form={form} onFinish={handleCreateOrUpdateDepartment} layout="vertical">
          <Form.Item
            name="department_name"
            label="Department Name"
            rules={[{ required: true, message: 'Please enter department name' }]}
          >
            <Input size="large" placeholder="Department of Admissions and Credit Evaluation" />
          </Form.Item>

          <Form.Item
            name="department_code"
            label="Department Code"
            rules={[{ required: true, message: 'Please enter department code' }]}
          >
            <Input size="large" placeholder="DACE" />
          </Form.Item>

          <Form.Item name="contact_email" label="Contact Email">
            <Input size="large" type="email" placeholder="admissions@university.edu.my" />
          </Form.Item>

          <Form.Item name="contact_phone" label="Contact Phone">
            <Input size="large" placeholder="+60-3-555-4001" />
          </Form.Item>

          <Form.Item name="office_location" label="Office Location">
            <Input size="large" placeholder="Administration Building - Level 1" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Handles student admissions, application processing, and credit evaluation services" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editMode ? 'Update' : 'Create'} Department
              </Button>
              <Button onClick={() => {
                setShowDepartmentModal(false);
                setEditMode(false);
                setSelectedItem(null);
                form.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Document Details Modal */}
      <Modal
        title={
          <Space>
            <FileTextOutlined />
            <span>Document Details & Preview</span>
          </Space>
        }
        open={showDocumentModal}
        onCancel={() => {
          setShowDocumentModal(false);
          setSelectedDocument(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setShowDocumentModal(false);
            setSelectedDocument(null);
          }}>
            Close
          </Button>,
          <Button 
            key="download" 
            type="primary" 
            icon={<EyeOutlined />}
            onClick={() => handleDownloadDocument(selectedDocument?.document_id)}
          >
            Download Document
          </Button>
        ]}
        width={900}
        bodyStyle={{ maxHeight: '80vh', overflowY: 'auto' }}
      >
        {selectedDocument && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Document ID" span={2}>
                {selectedDocument.document_id}
              </Descriptions.Item>
              <Descriptions.Item label="User">
                {selectedDocument.first_name} {selectedDocument.last_name}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedDocument.email}
              </Descriptions.Item>
              <Descriptions.Item label="Document Type">
                <Tag color="blue">{selectedDocument.document_type?.toUpperCase()}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="File Name">
                {selectedDocument.document_name}
              </Descriptions.Item>
              <Descriptions.Item label="File Size">
                {selectedDocument.file_size_kb} KB
              </Descriptions.Item>
              <Descriptions.Item label="Verification Status">
                {getStatusTag(selectedDocument.verification_status)}
              </Descriptions.Item>
              <Descriptions.Item label="Upload Date">
                {moment(selectedDocument.upload_date).format('MMM DD, YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Verified By">
                {selectedDocument.verified_by || 'Not yet verified'}
              </Descriptions.Item>
            </Descriptions>

            {selectedDocument.verification_status === 'pending' && (
              <Card 
                style={{ background: '#fff7e6', borderColor: '#ffd591', marginTop: '16px' }}
                size="small"
              >
                <Space>
                  <Button 
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    onClick={() => {
                      handleVerifyDocument(selectedDocument.document_id, 'verified');
                      setShowDocumentModal(false);
                    }}
                  >
                    Verify Document
                  </Button>
                  <Button 
                    danger
                    icon={<CloseCircleOutlined />}
                    onClick={() => {
                      handleVerifyDocument(selectedDocument.document_id, 'rejected');
                      setShowDocumentModal(false);
                    }}
                  >
                    Reject Document
                  </Button>
                </Space>
              </Card>
            )}

            {/* Document Preview */}
            {renderDocumentViewer(selectedDocument)}
          </div>
        )}
      </Modal>

      {/* Staff Create/Update Modal */}
      <Modal
        title={editMode ? 'Edit Staff Member' : 'Add New Staff Member'}
        open={showStaffModal}
        onCancel={() => {
          setShowStaffModal(false);
          setEditMode(false);
          setSelectedItem(null);
          form.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form form={form} onFinish={handleCreateOrUpdateStaff} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="first_name"
                label="First Name"
                rules={[{ required: true, message: 'Please enter first name' }]}
              >
                <Input size="large" placeholder="John" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="last_name"
                label="Last Name"
                rules={[{ required: true, message: 'Please enter last name' }]}
              >
                <Input size="large" placeholder="Smith" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="faculty_id"
            label="Faculty"
            rules={[{ required: true, message: 'Please select faculty' }]}
          >
            <Select size="large" placeholder="Select faculty">
              {faculties.map((faculty) => (
                <Option key={faculty.faculty_id} value={faculty.faculty_id}>
                  {faculty.faculty_name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="position"
                label="Position"
                rules={[{ required: true, message: 'Please enter position' }]}
              >
                <Input size="large" placeholder="Professor" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="specialization"
                label="Specialization"
              >
                <Input size="large" placeholder="Computer Science" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Please enter email' },
                  { type: 'email', message: 'Please enter valid email' }
                ]}
              >
                <Input size="large" placeholder="john.smith@university.edu.my" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone_number"
                label="Phone Number"
              >
                <Input size="large" placeholder="+60-3-555-0101" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="office_location"
            label="Office Location"
          >
            <Input size="large" placeholder="Block A-301" />
          </Form.Item>

          <Form.Item
            name="hire_date"
            label="Hire Date"
          >
            <Input size="large" type="date" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editMode ? 'Update' : 'Create'} Staff Member
              </Button>
              <Button onClick={() => {
                setShowStaffModal(false);
                setEditMode(false);
                setSelectedItem(null);
                form.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default AdminDashboard;
