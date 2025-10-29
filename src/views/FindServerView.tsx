import React, { useState } from 'react';
import { Input, Button, Table, Toast, Spin } from '@douyinfe/semi-ui';
import { IconSearch } from '@douyinfe/semi-icons';
import myrequest from '@/utils/request';

interface ServerData {
  addr: string;
  name: string;
  player1: number;
  player2: number;
  map: string;
}

const FindServerView: React.FC = () => {
  const [showSearchHint, setShowSearchHint] = useState(true);
  const [data, setData] = useState<ServerData[]>([]);
  const [serverName, setServerName] = useState('');
  const [loading, setLoading] = useState(false);

  const searchButton = () => {
    setLoading(true);
    setShowSearchHint(false);
    myrequest
      .get(`/master_query?serverName=${serverName}&page_size=100`)
      .then((res) => {
        const columnData = res.data.map((item: any) => ({
          player1: item.currentPlayers,
          player2: item.maxPlayers,
          map: item.map,
          name: item.name,
          addr: `${item.ipAddress}:${item.port}`,
        }));
        setData(columnData);
        Toast.success('搜索成功');
      })
      .catch((error) => {
        console.error(error);
        Toast.error('搜索失败');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const addButton = (addr: string) => {
    myrequest
      .get(`/serverAddByMasterQuery?addr=${addr}`)
      .then(() => {
        Toast.success('添加成功');
      })
      .catch(() => {
        Toast.error('添加失败');
      });
  };

  const columns = [
    {
      title: '地址',
      dataIndex: 'addr',
      width: 180,
    },
    {
      title: '名称',
      dataIndex: 'name',
      width: 300,
    },
    {
      title: '玩家状态',
      dataIndex: 'status',
      width: 150,
      render: (_: any, record: ServerData) => `${record.player1} / ${record.player2} Players`,
    },
    {
      title: '当前地图',
      dataIndex: 'map',
      width: 150,
    },
    {
      title: '操作',
      dataIndex: 'action',
      width: 150,
      render: (_: any, record: ServerData) => (
        <Button theme="solid" type="primary" onClick={() => addButton(record.addr)}>
          单独添加
        </Button>
      ),
    },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 搜索栏 */}
      <div
        style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
          paddingBottom: '10px',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <Input
          value={serverName}
          onChange={setServerName}
          placeholder="请输入服务器名称"
          onEnterPress={searchButton}
          size="large"
          style={{ flex: 1 }}
        />
        <Button theme="solid" type="primary" onClick={searchButton} size="large" icon={<IconSearch />}>
          搜索
        </Button>
        {loading && <Spin />}
      </div>

      {/* 搜索提示 */}
      {showSearchHint ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '300px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '40px 50px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '16px',
              boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
              textAlign: 'center',
              maxWidth: '450px',
            }}
          >
            <IconSearch
              size="extra-large"
              style={{
                fontSize: '48px',
                color: '#ffffff',
                marginBottom: '20px',
                filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))',
              }}
            />
            <div
              style={{
                fontSize: '26px',
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: '12px',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
              }}
            >
              请先进行搜索
            </div>
            <div
              style={{
                fontSize: '16px',
                color: 'rgba(255, 255, 255, 0.9)',
                lineHeight: 1.8,
              }}
            >
              输入您感兴趣的服务器关键词，系统将为您提供相关信息。
            </div>
          </div>
        </div>
      ) : (
        <div style={{ width: '100%', overflow: 'hidden' }}>
          <Table
            columns={columns}
            dataSource={data}
            bordered
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
            }}
            scroll={{ y: 400 }}
            loading={loading}
          />
        </div>
      )}
    </div>
  );
};

export default FindServerView;

