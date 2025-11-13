import React, { useState } from 'react';
import { 
  SearchOutlined, 
  MoreOutlined, 
  PlayCircleOutlined, 
  PauseCircleOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
  InfoOutlined,
  UserOutlined
} from '@ant-design/icons';
import { 
  Card, 
  Input, 
  Table, 
  Tag, 
  Button, 
  Badge, 
  Collapse, 
  Space, 
  Tooltip,
  Popover,
  List 
} from 'antd';
import 'antd/dist/reset.css';

// 定义设备任务类型
interface DeviceTask {
  id: string;
  name: string;
  type: string;
  startTime: string;
  endTime: string;
  status: 'running' | 'paused' | 'pending' | 'completed';
  operator: string;
  device: string;
  tags?: string[];
}

// 模拟数据
const mockData: {
  running: DeviceTask[];
  paused: DeviceTask[];
  pending: DeviceTask[];
  history: {
    title: string;
    tasks: DeviceTask[];
  }[];
} = {
  running: [
    {
      id: 'task-1',
      name: 'NDVI采集任务',
      type: 'Product',
      startTime: '2024-11-10 08:00:00',
      endTime: '2024-11-10 10:00:00',
      status: 'running',
      operator: '温室管理系统-03-0443',
      device: '无人机A',
      tags: ['自动执行', '实时传输']
    }
  ],
  paused: [
    {
      id: 'task-2',
      name: 'NDVI采集任务',
      type: 'Days AM',
      startTime: '2024-11-10 08:00:00',
      endTime: '2024-11-10 10:00:00',
      status: 'paused',
      operator: '温室管理系统-03-0443',
      device: '无人机B',
      tags: ['手动暂停', '待恢复']
    }
  ],
  pending: [
    {
      id: 'task-3',
      name: 'NDVI采集任务',
      type: 'Days AM',
      startTime: '2024-11-10 08:00:00',
      endTime: '2024-11-10 10:00:00',
      status: 'pending',
      operator: '温室管理系统-03-0443',
      device: '无人机C',
      tags: ['定时任务', '未开始']
    }
  ],
  history: [
    {
      title: 'NDVI采集任务',
      tasks: [
        {
          id: 'history-1',
          name: 'NDVI数据采集任务#1',
          type: 'HH',
          startTime: '2024-08-19 09:00:00',
          endTime: '2024-08-19 10:00:00',
          status: 'completed',
          operator: '温室管理系统-03-0443',
          device: '无人机A',
          tags: ['已完成', '正常结束']
        },
        {
          id: 'history-2',
          name: 'NDVI数据采集任务#2',
          type: 'HH',
          startTime: '2024-08-19 09:00:00',
          endTime: '2024-08-19 10:00:00',
          status: 'completed',
          operator: '温室管理系统-03-0443',
          device: '无人机A',
          tags: ['已完成', '正常结束']
        }
      ]
    },
    {
      title: 'NDVI数据采集与分析及数据处理与...',
      tasks: [
        {
          id: 'history-3',
          name: '综合数据处理任务',
          type: '',
          startTime: '2024-08-11',
          endTime: '2024-08-16',
          status: 'completed',
          operator: '温室管理系统-03-0443',
          device: '',
          tags: ['已完成', '批量处理']
        }
      ]
    },
    {
      title: 'NDVI采集任务',
      tasks: [
        {
          id: 'history-4',
          name: '常规采集任务',
          type: '',
          startTime: '2024-08-01',
          endTime: '2024-08-04',
          status: 'completed',
          operator: '温室管理系统-03-0443',
          device: '',
          tags: ['已完成', '周期任务']
        }
      ]
    }
  ]
};

// 状态标签组件
const StatusTag: React.FC<{ status: string }> = ({ status }) => {
  const statusConfig = {
    running: { color: 'green', text: '运行中', icon: <PlayCircleOutlined /> },
    paused: { color: 'blue', text: '暂停中', icon: <PauseCircleOutlined /> },
    pending: { color: 'orange', text: '未开始', icon: <ClockCircleOutlined /> },
    completed: { color: 'gray', text: '已完成', icon: <HistoryOutlined /> }
  };

  const config = statusConfig[status as keyof typeof statusConfig] || 
                 statusConfig.completed;

  return (
    <Tag color={config.color} icon={config.icon} className="flex items-center gap-1">
      {config.text}
    </Tag>
  );
};

// 任务操作按钮组件
const TaskActionButton: React.FC<{ 
  status: DeviceTask['status'], 
  onClick: () => void 
}> = ({ status, onClick }) => {
  const buttonConfig = {
    running: { text: '进入直播', color: 'primary', icon: <PlayCircleOutlined /> },
    paused: { text: '继续直播', color: 'success', icon: <PlayCircleOutlined /> },
    pending: { text: '开始直播', color: 'default', icon: <PlayCircleOutlined /> },
    completed: { text: '查看详情', color: 'default', icon: <InfoOutlined /> }
  };

  const config = buttonConfig[status];

  return (
    <Button 
      type={config.color as any} 
      icon={config.icon}
      onClick={onClick}
      size="small"
      className="transition-all duration-300 hover:shadow-md"
    >
      {config.text}
    </Button>
  );
};

// 任务项组件
const TaskItem: React.FC<{ task: DeviceTask, showAction?: boolean }> = ({ 
  task, 
  showAction = true 
}) => {
  const handleActionClick = () => {
    console.log(`Action clicked for task ${task.id}`);
    // TODO实际应用中添加对应的处理逻辑
  };

  return (
    <div className="p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors duration-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium text-gray-800">{task.name}</h3>
            {task.type && (
              <Badge variant="outline" className="text-xs">
                {task.type}
              </Badge>
            )}
            <StatusTag status={task.status} />
          </div>
          
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <ClockCircleOutlined className="text-gray-400" />
              <span>{task.startTime} - {task.endTime}</span>
            </div>
            <div className="flex items-center gap-1">
              <UserOutlined className="text-gray-400" />
              <span>{task.operator}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {task.tags && task.tags.map((tag, idx) => (
            <Tag key={idx} color="default" className="text-xs">
              {tag}
            </Tag>
          ))}
          
          {showAction && (
            <TaskActionButton 
              status={task.status} 
              onClick={handleActionClick} 
            />
          )}
          
          <Popover 
            content={
              <div className="w-40">
                <p className="cursor-pointer hover:text-primary p-1">查看详情</p>
                <p className="cursor-pointer hover:text-primary p-1">编辑任务</p>
                <p className="cursor-pointer hover:text-primary p-1 text-red-500">删除任务</p>
              </div>
            }
            trigger="click"
          >
            <Button icon={<MoreOutlined />} size="small" type="text" />
          </Popover>
        </div>
      </div>
    </div>
  );
};

// 历史任务折叠面板
const HistoryCollapse: React.FC<{ historyData: typeof mockData.history }> = ({ historyData }) => {
  return (
    <Collapse 
      defaultActiveKey={[]}
      className="mt-4"
      bordered={false}
    >
      {historyData.map((group, index) => (
        <Collapse.Panel 
          key={index} 
          header={
            <div className="flex justify-between items-center w-full">
              <span className="font-medium">{group.title}</span>
              <span className="text-sm text-gray-500">
                {group.tasks[0]?.startTime.split(' ')[0]} 至 {group.tasks[0]?.endTime.split(' ')[0]}
              </span>
            </div>
          }
          className="border rounded-lg overflow-hidden mb-3"
        >
          <div className="bg-white">
            {group.tasks.map(task => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        </Collapse.Panel>
      ))}
    </Collapse>
  );
};

// 主页面组件
const DeviceManagementPage: React.FC = () => {
  const [searchText, setSearchText] = useState('');

  const handleSearch = (value: string) => {
    setSearchText(value);
    // 实际应用中添加搜索逻辑
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-blue-900 text-white py-4 px-6 shadow-md">
        <div className="container mx-auto">
          <h1 className="text-xl font-bold">设备管理系统</h1>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="container mx-auto py-6 px-4 md:px-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-gray-800">我的设备 (000)</h2>
          <div className="w-full md:w-64">
            <Input
              placeholder="输入关键词搜索"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* 运行中任务 */}
        <Card 
          title={
            <div className="flex items-center gap-2">
              <StatusTag status="running" />
              <span>运行中</span>
            </div>
          }
          className="mb-6 overflow-hidden transition-all duration-300 hover:shadow-md"
        >
          {mockData.running.length > 0 ? (
            mockData.running.map(task => (
              <TaskItem key={task.id} task={task} />
            ))
          ) : (
            <div className="py-8 text-center text-gray-500">
              暂无运行中的任务
            </div>
          )}
        </Card>

        {/* 暂停中任务 */}
        <Card 
          title={
            <div className="flex items-center gap-2">
              <StatusTag status="paused" />
              <span>暂停中</span>
            </div>
          }
          className="mb-6 overflow-hidden transition-all duration-300 hover:shadow-md"
        >
          {mockData.paused.length > 0 ? (
            mockData.paused.map(task => (
              <TaskItem key={task.id} task={task} />
            ))
          ) : (
            <div className="py-8 text-center text-gray-500">
              暂无暂停中的任务
            </div>
          )}
        </Card>

        {/* 未开始任务 */}
        <Card 
          title={
            <div className="flex items-center gap-2">
              <StatusTag status="pending" />
              <span>未开始</span>
            </div>
          }
          className="mb-6 overflow-hidden transition-all duration-300 hover:shadow-md"
        >
          {mockData.pending.length > 0 ? (
            mockData.pending.map(task => (
              <TaskItem key={task.id} task={task} />
            ))
          ) : (
            <div className="py-8 text-center text-gray-500">
              暂无未开始的任务
            </div>
          )}
        </Card>

        {/* 历史记录 */}
        <Card 
          title={
            <div className="flex items-center gap-2">
              <HistoryOutlined />
              <span>历史记录</span>
            </div>
          }
          className="mb-6 overflow-hidden transition-all duration-300 hover:shadow-md"
        >
          <HistoryCollapse historyData={mockData.history} />
        </Card>
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-100 py-4 px-6 text-center text-gray-500 text-sm">
        <div className="container mx-auto">
          © 2024 设备管理系统 - 版权所有
        </div>
      </footer>
    </div>
  );
};

export default DeviceManagementPage;