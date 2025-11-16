import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Row, Col, Typography, Statistic, Timeline, Space, Layout, Menu, Tag } from 'antd';
import { 
  BookOutlined, 
  TeamOutlined, 
  TrophyOutlined, 
  GlobalOutlined,
  CheckCircleOutlined,
  RocketOutlined
} from '@ant-design/icons';
import api from '../services/api';

const { Title, Paragraph, Text } = Typography;
const { Header } = Layout;

const Home = () => {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({
    totalPrograms: 0,
    totalFaculties: 0,
    totalDepartments: 0
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetchPrograms();
    fetchDepartments();
    checkLoginStatus();
  }, []);

  const checkLoginStatus = () => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  };

  const handleApplyClick = () => {
    if (isLoggedIn) {
      // If logged in, go to dashboard to submit application
      navigate('/dashboard');
    } else {
      // If not logged in, go to login page
      navigate('/login');
    }
  };

  const fetchPrograms = async () => {
    try {
      const response = await api.get('/programs');
      setPrograms(response.data.slice(0, 6)); // Show top 6 programs on home
      setStats(prev => ({
        ...prev,
        totalPrograms: response.data.length,
        totalFaculties: [...new Set(response.data.map(p => p.faculty_id))].length
      }));
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
      setStats(prev => ({
        ...prev,
        totalDepartments: response.data.length
      }));
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Header Navigation */}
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
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
              onClick: () => navigate('/programs')
            },
            {
              key: 'departments',
              icon: <TeamOutlined />,
              label: 'Departments',
              onClick: () => {
                const departmentsSection = document.getElementById('departments-section');
                if (departmentsSection) {
                  departmentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }
            }
          ]}
        />
      </Header>

      <div style={{ background: '#f0f2f5' }}>
      {/* Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '80px 20px',
        textAlign: 'center',
        color: 'white'
      }}>
        <Title style={{ color: 'white', fontSize: '48px', marginBottom: '20px' }}>
          Welcome to University Admission Portal
        </Title>
        <Paragraph style={{ color: 'white', fontSize: '20px', maxWidth: '800px', margin: '0 auto 40px' }}>
          Start your journey to excellence. Apply to world-class programs and join thousands of successful students.
        </Paragraph>
        <Space size="large">
          <Button 
            type="primary" 
            size="large" 
            onClick={handleApplyClick}
            style={{ height: '50px', fontSize: '18px', padding: '0 40px' }}
          >
            {isLoggedIn ? 'Go to Dashboard' : 'Apply Now'}
          </Button>
          {!isLoggedIn && (
            <Button 
              size="large" 
              onClick={() => navigate('/login')}
              style={{ height: '50px', fontSize: '18px', padding: '0 40px', background: 'white', color: '#667eea' }}
            >
              Student Login
            </Button>
          )}
          {isLoggedIn && (
            <Button 
              size="large" 
              onClick={() => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setIsLoggedIn(false);
              }}
              style={{ height: '50px', fontSize: '18px', padding: '0 40px', background: 'white', color: '#667eea' }}
            >
              Logout
            </Button>
          )}
        </Space>
      </div>

      {/* Statistics Section */}
      <div style={{ padding: '60px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <Row gutter={[32, 32]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Active Programs"
                value={stats.totalPrograms}
                prefix={<BookOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Faculties"
                value={stats.totalFaculties}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Service Departments"
                value={stats.totalDepartments}
                prefix={<GlobalOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Success Rate"
                value={95}
                suffix="%"
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* Programs Section */}
      <div style={{ padding: '60px 20px', background: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <Title level={2} style={{ textAlign: 'center', marginBottom: '40px' }}>
            Our Programs
          </Title>
          <Row gutter={[24, 24]}>
            {programs.map((program) => (
              <Col xs={24} sm={12} md={8} key={program.program_id}>
                <Card
                  hoverable
                  style={{ height: '100%' }}
                  actions={[
                    <Button type="link" onClick={handleApplyClick}>
                      {isLoggedIn ? 'Apply' : 'Apply Now'}
                    </Button>
                  ]}
                >
                  <Title level={4}>{program.program_name}</Title>
                  <Text type="secondary">{program.program_code}</Text>
                  <Paragraph style={{ marginTop: '12px' }}>
                    {program.description || 'Comprehensive program designed for your success.'}
                  </Paragraph>
                  <Space>
                    <Text strong>Duration:</Text>
                    <Text>{program.duration_years} years</Text>
                  </Space>
                  <br />
                  <Space>
                    <Text strong>Level:</Text>
                    <Text style={{ textTransform: 'capitalize' }}>{program.degree_level}</Text>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
          {programs.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text type="secondary">Loading programs...</Text>
            </div>
          )}
          {programs.length > 0 && (
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <Button 
                type="primary" 
                size="large"
                icon={<BookOutlined />}
                onClick={() => navigate('/programs')}
                style={{ 
                  height: '50px', 
                  fontSize: '18px', 
                  padding: '0 40px' 
                }}
              >
                View All Programs ({stats.totalPrograms})
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Service Departments Section */}
      <div id="departments-section" style={{ padding: '60px 20px', background: '#f6f8fa' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <Title level={2} style={{ textAlign: 'center', marginBottom: '40px' }}>
            Service Departments
          </Title>
          <Paragraph style={{ textAlign: 'center', fontSize: '16px', marginBottom: '40px', color: '#666' }}>
            Our dedicated service departments are here to support you throughout your academic journey
          </Paragraph>
          <Row gutter={[24, 24]}>
            {departments.map((dept) => (
              <Col xs={24} sm={12} md={8} key={dept.department_id}>
                <Card
                  hoverable
                  style={{ height: '100%' }}
                  title={
                    <Space direction="vertical" size={0}>
                      <Text strong style={{ fontSize: '16px' }}>{dept.department_name}</Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>{dept.department_code}</Text>
                    </Space>
                  }
                >
                  <Paragraph style={{ minHeight: '60px' }}>
                    {dept.description}
                  </Paragraph>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div>
                      <Text strong>Email: </Text>
                      <Text copyable>{dept.contact_email}</Text>
                    </div>
                    <div>
                      <Text strong>Phone: </Text>
                      <Text>{dept.contact_phone}</Text>
                    </div>
                    <div>
                      <Text strong>Location: </Text>
                      <Text>{dept.office_location}</Text>
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
          {departments.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text type="secondary">Loading departments...</Text>
            </div>
          )}
        </div>
      </div>

      {/* Application Process */}
      <div style={{ padding: '60px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '40px' }}>
          Application Process
        </Title>
        <Row gutter={[32, 32]}>
          <Col xs={24} md={12}>
            <Timeline
              items={[
                {
                  color: 'green',
                  dot: <CheckCircleOutlined style={{ fontSize: '16px' }} />,
                  children: (
                    <>
                      <Title level={4}>1. Create Account</Title>
                      <Paragraph>Register with your personal information and create your applicant profile.</Paragraph>
                    </>
                  ),
                },
                {
                  color: 'blue',
                  dot: <RocketOutlined style={{ fontSize: '16px' }} />,
                  children: (
                    <>
                      <Title level={4}>2. Choose Program</Title>
                      <Paragraph>Browse available programs and select the one that matches your goals.</Paragraph>
                    </>
                  ),
                },
                {
                  color: 'orange',
                  dot: <BookOutlined style={{ fontSize: '16px' }} />,
                  children: (
                    <>
                      <Title level={4}>3. Submit Application</Title>
                      <Paragraph>Complete your application form and upload required documents.</Paragraph>
                    </>
                  ),
                },
                {
                  color: 'purple',
                  dot: <TrophyOutlined style={{ fontSize: '16px' }} />,
                  children: (
                    <>
                      <Title level={4}>4. Get Accepted</Title>
                      <Paragraph>Receive your admission decision and start your journey!</Paragraph>
                    </>
                  ),
                },
              ]}
            />
          </Col>
          <Col xs={24} md={12}>
            <Card style={{ background: '#f6f8fa', height: '100%' }}>
              <Title level={3}>Why Choose Us?</Title>
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <div>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                  <Text strong>World-Class Faculty</Text>
                  <Paragraph style={{ marginLeft: '24px' }}>
                    Learn from internationally recognized professors and industry experts.
                  </Paragraph>
                </div>
                <div>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                  <Text strong>Modern Facilities</Text>
                  <Paragraph style={{ marginLeft: '24px' }}>
                    Access state-of-the-art labs, libraries, and learning resources.
                  </Paragraph>
                </div>
                <div>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                  <Text strong>Career Support</Text>
                  <Paragraph style={{ marginLeft: '24px' }}>
                    Benefit from our extensive alumni network and career services.
                  </Paragraph>
                </div>
                <div>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
                  <Text strong>Global Recognition</Text>
                  <Paragraph style={{ marginLeft: '24px' }}>
                    Graduate with a degree recognized worldwide by top employers.
                  </Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Footer */}
      <div style={{ 
        background: '#001529', 
        color: 'white', 
        padding: '40px 20px',
        textAlign: 'center',
        marginTop: '60px'
      }}>
        <Title level={4} style={{ color: 'white' }}>Ready to Start Your Journey?</Title>
        <Paragraph style={{ color: 'rgba(255,255,255,0.65)' }}>
          Join thousands of successful students who have transformed their careers with us.
        </Paragraph>
        <Button 
          type="primary" 
          size="large" 
          onClick={handleApplyClick}
          style={{ marginTop: '20px' }}
        >
          {isLoggedIn ? 'Go to Dashboard' : 'Apply Today'}
        </Button>
        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Text style={{ color: 'rgba(255,255,255,0.45)' }}>
            © 2024 University Admission Portal. All rights reserved.
          </Text>
        </div>
      </div>
      </div>
    </Layout>
  );
};

export default Home;

