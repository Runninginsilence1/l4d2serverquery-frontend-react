import React from 'react';
import { Card, Layout, Divider } from '@douyinfe/semi-ui';
import { IconTop, IconFilter, IconPlus, IconList } from '@douyinfe/semi-icons';
import TestView from './views/TestView';
import TagView from './views/TagView';
import AddServerView from './views/AddServerView';
import TableView from './views/TableView';
import './App.css';

const { Header, Content } = Layout;

function App() {
  return (
    <div className="app-container">
      {/* Header */}
      <div className="header-section">
        <h1 className="app-title">
          <IconTop style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          L4D2 服务器查询系统
        </h1>
      </div>

      {/* Content */}
      <div className="content-wrapper">
        {/* 筛选与管理卡片 */}
        <Card
          className="section-card tag-section"
          title={
            <div className="card-title">
              <IconFilter style={{ marginRight: '8px' }} />
              筛选与管理
            </div>
          }
          headerExtraContent={null}
          shadows="hover"
        >
          <TestView />
          <Divider />
          <TagView />
        </Card>

        {/* 添加服务器卡片 */}
        <Card
          className="section-card add-section"
          title={
            <div className="card-title">
              <IconPlus style={{ marginRight: '8px' }} />
              添加服务器
            </div>
          }
          shadows="hover"
        >
          <AddServerView />
        </Card>

        {/* 服务器列表卡片 */}
        <Card
          className="section-card table-section"
          title={
            <div className="card-title">
              <IconList style={{ marginRight: '8px' }} />
              服务器列表
            </div>
          }
          shadows="hover"
        >
          <TableView />
        </Card>
      </div>
    </div>
  );
}

export default App;
