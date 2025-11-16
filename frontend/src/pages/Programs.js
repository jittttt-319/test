import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Layout, 
  Card, 
  Row, 
  Col, 
  Typography, 
  Button, 
  Space, 
  Input, 
  Select, 
  Tag,
  Empty,
  Menu
} from 'antd';
import { 
  BookOutlined, 
  SearchOutlined,
  FilterOutlined,
  TeamOutlined
} from '@ant-design/icons';
import api from '../services/api';

const { Title, Paragraph, Text } = Typography;
const { Header } = Layout;
const { Option } = Select;
const { Search } = Input;

const Programs = () => {
  const navigate = useNavigate();
  const [allPrograms, setAllPrograms] = useState([]);
  const [filteredPrograms, setFilteredPrograms] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    faculty: null,
    degreeLevel: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrograms();
    fetchFaculties();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, allPrograms]);

  const fetchPrograms = async () => {
    try {
      const response = await api.get('/programs');
      setAllPrograms(response.data);
      setFilteredPrograms(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching programs:', error);
      setLoading(false);
    }
  };

  const fetchFaculties = async () => {
    try {
      const response = await api.get('/faculties');
      setFaculties(response.data);
    } catch (error) {
      console.error('Error fetching faculties:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...allPrograms];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(program =>
        program.program_name.toLowerCase().includes(searchLower) ||
        program.program_code.toLowerCase().includes(searchLower) ||
        (program.description && program.description.toLowerCase().includes(searchLower))
      );
    }

    // Faculty filter
    if (filters.faculty) {
      filtered = filtered.filter(program => program.faculty_id === parseInt(filters.faculty));
    }

    // Degree level filter
    if (filters.degreeLevel) {
      filtered = filtered.filter(program => program.degree_level === filters.degreeLevel);
    }

    setFilteredPrograms(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      faculty: null,
      degreeLevel: null
    });
  };

  const handleApplyClick = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Header */}
      <Header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 1000, 
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 50px',
        background: '#001529',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <BookOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            University Admission Portal
          </Title>
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          style={{ flex: 1, minWidth: 0, justifyContent: 'flex-end', border: 'none' }}
          items={[
            {
              key: 'programs',
              icon: <BookOutlined />,
              label: 'Programs',
              onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' })
            },
            {
              key: 'departments',
              icon: <TeamOutlined />,
              label: 'Departments',
              onClick: () => {
                navigate('/');
                setTimeout(() => {
                  const departmentsSection = document.getElementById('departments-section');
                  if (departmentsSection) {
                    departmentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }, 100);
              }
            }
          ]}
        />
      </Header>

      <div style={{ padding: '40px 20px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Page Header */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <Title level={1}>All Programs</Title>
          <Paragraph style={{ fontSize: '18px', color: '#666' }}>
            Explore our comprehensive range of academic programs
          </Paragraph>
        </div>

        {/* Filters Section */}
        <Card style={{ marginBottom: '30px' }}>
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FilterOutlined style={{ fontSize: '18px' }} />
              <Text strong style={{ fontSize: '16px' }}>Filter Programs</Text>
            </div>
            
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8}>
                <Search
                  placeholder="Search by program name or code"
                  allowClear
                  size="large"
                  prefix={<SearchOutlined />}
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Select
                  placeholder="Filter by Faculty"
                  allowClear
                  size="large"
                  style={{ width: '100%' }}
                  value={filters.faculty}
                  onChange={(value) => handleFilterChange('faculty', value)}
                >
                  {faculties.map((faculty) => (
                    <Option key={faculty.faculty_id} value={faculty.faculty_id}>
                      {faculty.faculty_name}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Select
                  placeholder="Filter by Degree Level"
                  allowClear
                  size="large"
                  style={{ width: '100%' }}
                  value={filters.degreeLevel}
                  onChange={(value) => handleFilterChange('degreeLevel', value)}
                >
                  <Option value="undergraduate">Undergraduate</Option>
                  <Option value="graduate">Graduate</Option>
                  <Option value="doctoral">Doctoral</Option>
                </Select>
              </Col>
            </Row>

            {(filters.search || filters.faculty || filters.degreeLevel) && (
              <div>
                <Button type="link" onClick={clearFilters}>
                  Clear All Filters
                </Button>
                <Text type="secondary" style={{ marginLeft: '10px' }}>
                  Showing {filteredPrograms.length} of {allPrograms.length} programs
                </Text>
              </div>
            )}
          </Space>
        </Card>

        {/* Programs Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <Text type="secondary">Loading programs...</Text>
          </div>
        ) : filteredPrograms.length === 0 ? (
          <Empty 
            description="No programs found matching your filters"
            style={{ padding: '60px' }}
          >
            <Button onClick={clearFilters}>Clear Filters</Button>
          </Empty>
        ) : (
          <>
            <div style={{ marginBottom: '20px' }}>
              <Text strong>
                {filteredPrograms.length} {filteredPrograms.length === 1 ? 'Program' : 'Programs'} Found
              </Text>
            </div>
            <Row gutter={[24, 24]}>
              {filteredPrograms.map((program) => (
                <Col xs={24} sm={12} md={8} lg={6} key={program.program_id}>
                  <Card
                    hoverable
                    style={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      minHeight: '400px'
                    }}
                    bodyStyle={{ 
                      flex: 1, 
                      display: 'flex', 
                      flexDirection: 'column',
                      padding: '20px'
                    }}
                    actions={[
                      <Button type="link" onClick={handleApplyClick} style={{ width: '100%' }}>
                        Apply Now
                      </Button>
                    ]}
                  >
                    <div style={{ 
                      flex: 1, 
                      display: 'flex', 
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}>
                      <div>
                        <Title level={4} style={{ marginBottom: '8px', fontSize: '18px', lineHeight: '1.4' }}>
                          {program.program_name}
                        </Title>
                        <Space style={{ marginBottom: '12px' }} wrap>
                          <Tag color="blue">{program.program_code}</Tag>
                          <Tag color="green" style={{ textTransform: 'capitalize' }}>
                            {program.degree_level}
                          </Tag>
                        </Space>
                        <Paragraph 
                          style={{ 
                            marginTop: '12px', 
                            height: '60px',
                            color: '#666',
                            fontSize: '14px',
                            lineHeight: '1.5',
                            marginBottom: '12px',
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical'
                          }}
                        >
                          {program.description || 'Comprehensive program designed for your success.'}
                        </Paragraph>
                      </div>
                      <Space direction="vertical" size="small" style={{ width: '100%', marginTop: 'auto' }}>
                        <div>
                          <Text strong>Faculty: </Text>
                          <Text style={{ fontSize: '13px' }}>{program.faculty_name}</Text>
                        </div>
                        <div>
                          <Text strong>Duration: </Text>
                          <Text style={{ fontSize: '13px' }}>{program.duration_years} years</Text>
                        </div>
                      </Space>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Programs;

