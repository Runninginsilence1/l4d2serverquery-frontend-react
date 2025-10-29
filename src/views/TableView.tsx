import React, { useState } from 'react';
import {
  Input,
  Button,
  Table,
  Toast,
  Modal,
  Checkbox,
  CheckboxGroup,
  Tag,
  InputNumber,
  Space,
  Empty,
  Badge,
} from '@douyinfe/semi-ui';
import {
  IconSearch,
  IconCopy,
  IconUser,
  IconRefresh,
  IconDelete,
  IconTop,
  IconAlertTriangle,
  IconCheckCircleStroked,
} from '@douyinfe/semi-icons';
import { useTagStore } from '@/stores/tagStore';
import myrequest from '@/utils/request';
import { getAllTags, bindTagsToServer, getServerTags } from '@/api/tag';
import clipboard from 'clipboard';

// 初始化 clipboard
const cc = clipboard;

interface ServerData {
  id: number;
  address: string;
  serverName: string;
  map: string;
  onlinePlayers: number;
  maxPlayers: number;
  playerRatio: string;
  lastQueryTimeString: string;
  tags?: Array<{ id: number; name: string }>;
}

interface TagData {
  id: number;
  name: string;
}

const TableView: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [minPlayers, setMinPlayers] = useState(0);
  const [maxPlayers, setMaxPlayers] = useState(0);
  const [statusDataExample, setStatusDataExample] = useState<ServerData[]>([]);
  const [fullServerList, setFullServerList] = useState<ServerData[]>([]); // 保存完整的服务器列表，用于前端搜索
  const [useFrontendSearch, setUseFrontendSearch] = useState(false); // 是否使用前端搜索
  const [playerDialogVisible, setPlayerDialogVisible] = useState(false);
  const [bindTagDialogVisible, setBindTagDialogVisible] = useState(false);
  const [playersData, setPlayersData] = useState<Array<{ name: string }>>([]);
  const [allTags, setAllTags] = useState<TagData[]>([]);
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [currentServerId, setCurrentServerId] = useState(0);
  const [currentServerName, setCurrentServerName] = useState('');

  const { selectedTags: filterTags } = useTagStore();

  // 查询玩家
  const queryPlayerFunc = (id: number, addr: string) => {
    myrequest
      .post('/players/query', { addr })
      .then((res) => {
        setPlayersData(res.data);
        setPlayerDialogVisible(true);
      })
      .catch((error) => {
        Toast.error('查询失败! 请查看控制台输出');
        console.error(error.response?.data);
      });
  };

  // 刷新服务器
  const refreshServerFunc = (id: number) => {
    myrequest
      .get(`/singleServer/${id}`)
      .then((res) => {
        const updatedServer = {
          ...res.data,
          playerRatio: `${res.data.onlinePlayers}/${res.data.maxPlayers}`,
        };
        
        // 更新当前显示列表
        const index = statusDataExample.findIndex((item) => item.id === id);
        const updatedData = [...statusDataExample];
        updatedData[index] = updatedServer;
        setStatusDataExample(updatedData);
        
        // 同时更新完整列表
        const fullIndex = fullServerList.findIndex((item) => item.id === id);
        if (fullIndex !== -1) {
          const updatedFullList = [...fullServerList];
          updatedFullList[fullIndex] = updatedServer;
          setFullServerList(updatedFullList);
        }
        
        Toast.success('刷新成功');
      })
      .catch((error) => {
        Toast.error('访问接口失败!');
        console.error(error);
      });
  };

  // 前端搜索过滤函数
  const filterServersLocally = (servers: ServerData[]) => {
    let filtered = [...servers];

    // 关键字搜索
    if (searchText.trim()) {
      const keyword = searchText.toLowerCase();
      filtered = filtered.filter(
        (server) =>
          server.serverName.toLowerCase().includes(keyword) ||
          server.address.toLowerCase().includes(keyword) ||
          server.map.toLowerCase().includes(keyword)
      );
    }

    // 玩家数量过滤
    if (minPlayers > 0) {
      filtered = filtered.filter((server) => server.onlinePlayers >= minPlayers);
    }
    if (maxPlayers > 0) {
      filtered = filtered.filter((server) => server.onlinePlayers <= maxPlayers);
    }

    // 标签过滤
    if (filterTags.length > 0) {
      filtered = filtered.filter((server) =>
        server.tags?.some((tag) => filterTags.includes(tag.id))
      );
    }

    return filtered;
  };

  // 查询服务器列表（带标签和玩家数量过滤）
  const queryServerFuncV2 = () => {
    // 前端搜索模式：从已有数据中过滤
    if (useFrontendSearch) {
      if (fullServerList.length === 0) {
        Toast.warning('请先执行一次后端查询以获取数据，然后再使用前端搜索');
        return;
      }
      const filtered = filterServersLocally(fullServerList);
      setStatusDataExample(filtered);
      Toast.success(`前端搜索完成! 找到 ${filtered.length} 个服务器`);
      return;
    }

    // 后端搜索模式：调用 API
    const params: any = {
      name: searchText,
      tags: filterTags,
    };

    if (minPlayers > 0) {
      params.minPlayers = minPlayers;
    }
    if (maxPlayers > 0) {
      params.maxPlayers = maxPlayers;
    }

    myrequest
      .post('/serverList/v2', params)
      .then((response) => {
        const data = response.data.map((server: any) => ({
          ...server,
          playerRatio: `${server.onlinePlayers}/${server.maxPlayers}`,
        }));
        setStatusDataExample(data);
        setFullServerList(data); // 更新完整列表，供前端搜索使用
        Toast.success('查询成功!');
      })
      .catch((error) => {
        Toast.error('查询失败! 请查看控制台输出');
        console.error(error);
      });
  };

  // 判断服务器状态（5分钟内是否连接过）
  const statusRender = (timeStr: string): boolean => {
    const time = new Date(timeStr);
    const now = new Date();
    const timeDiff = now.getTime() - time.getTime();
    const timeDiffInMinutes = timeDiff / (1000 * 60);
    return timeDiffInMinutes <= 5;
  };

  // 获取当前时间格式化字符串
  const getCurrentTimeFormatted = (): string => {
    const now = new Date();
    return now
      .toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
      .replace(/\//g, '-')
      .replace(',', '');
  };

  // 连接服务器（复制连接指令）
  const connectServerFunc = (id: number, addr: string) => {
    cc.copy(`connect ${addr}`);
    myrequest
      .get(`/lastCopyTimeUpdate/${id}`)
      .then(() => {
        Toast.success('连接指令已复制! 更新服务器时间成功!');
      })
      .catch((error) => {
        Toast.error('更新服务器时间失败!');
        console.error(error);
      });

    const newTime = getCurrentTimeFormatted();
    
    // 更新当前显示列表
    const index = statusDataExample.findIndex((item) => item.id === id);
    const updatedData = [...statusDataExample];
    updatedData[index].lastQueryTimeString = newTime;
    setStatusDataExample(updatedData);
    
    // 同时更新完整列表
    const fullIndex = fullServerList.findIndex((item) => item.id === id);
    if (fullIndex !== -1) {
      const updatedFullList = [...fullServerList];
      updatedFullList[fullIndex].lastQueryTimeString = newTime;
      setFullServerList(updatedFullList);
    }
  };

  // 删除服务器
  const deleteServerInlineFunc = (id: number) => {
    if (id !== 0) {
      myrequest
        .delete(`/serverDelete/${id}`)
        .then(() => {
          Toast.success('删除成功!');
          
          // 从当前显示列表中删除
          const index = statusDataExample.findIndex((item) => item.id === id);
          if (index !== -1) {
            const updatedData = [...statusDataExample];
            updatedData.splice(index, 1);
            setStatusDataExample(updatedData);
          }
          
          // 同时从完整列表中删除
          const fullIndex = fullServerList.findIndex((item) => item.id === id);
          if (fullIndex !== -1) {
            const updatedFullList = [...fullServerList];
            updatedFullList.splice(fullIndex, 1);
            setFullServerList(updatedFullList);
          }
        })
        .catch(() => {
          Toast.error('删除失败!');
        });
    }
  };

  // 打开绑定标签对话框
  const openBindTagDialog = async (id: number, serverName: string) => {
    setCurrentServerId(id);
    setCurrentServerName(serverName);

    try {
      const tagsRes = await getAllTags();
      setAllTags(tagsRes.data);

      const serverTagsRes = await getServerTags(id);
      setSelectedTags(serverTagsRes.data.map((tag: any) => tag.id));

      setBindTagDialogVisible(true);
    } catch (error) {
      Toast.error('获取标签信息失败');
      console.error(error);
    }
  };

  // 保存标签绑定
  const saveTagBinding = async () => {
    try {
      await bindTagsToServer(currentServerId, selectedTags);
      Toast.success('标签绑定成功');
      setBindTagDialogVisible(false);
      queryServerFuncV2();
    } catch (error) {
      Toast.error('标签绑定失败');
      console.error(error);
    }
  };

  // 重置筛选条件
  const resetFilters = () => {
    setSearchText('');
    setMinPlayers(0);
    setMaxPlayers(0);
    Toast.info('已重置筛选条件');
  };

  const columns = [
    {
      title: '服务器地址',
      dataIndex: 'address',
      width: 180,
    },
    {
      title: '服务器名称',
      dataIndex: 'serverName',
      width: 200,
      ellipsis: { showTitle: true },
    },
    {
      title: '当前地图',
      dataIndex: 'map',
      width: 150,
    },
    {
      title: '玩家数量',
      dataIndex: 'playerRatio',
      width: 120,
      align: 'center' as const,
    },
    {
      title: '标签',
      dataIndex: 'tags',
      width: 200,
      render: (tags: Array<{ id: number; name: string }>) => {
        if (tags && tags.length > 0) {
          return (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {tags.map((tag) => (
                <Tag key={tag.id} size="small">
                  {tag.name}
                </Tag>
              ))}
            </div>
          );
        }
        return <span style={{ color: '#909399' }}>暂无标签</span>;
      },
    },
    {
      title: '最后复制时间',
      dataIndex: 'lastQueryTimeString',
      width: 180,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 150,
      align: 'center' as const,
      render: (_: any, record: ServerData) => {
        const isRecent = statusRender(record.lastQueryTimeString);
        return isRecent ? (
          <Badge count="5分钟内已连" type="warning">
            <IconAlertTriangle style={{ fontSize: '20px', color: '#faad14' }} />
          </Badge>
        ) : (
          <Badge count="推荐连接" type="success">
            <IconCheckCircleStroked style={{ fontSize: '20px', color: '#52c41a' }} />
          </Badge>
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      width: 400,
      align: 'center' as const,
      fixed: 'right' as const,
      render: (_: any, record: ServerData) => (
        <Space spacing="tight">
          <Button size="small" type="primary" onClick={() => connectServerFunc(record.id, record.address)} icon={<IconCopy />}>
            复制
          </Button>
          <Button size="small" type="tertiary" onClick={() => queryPlayerFunc(record.id, record.address)} icon={<IconUser />}>
            玩家
          </Button>
          <Button size="small" type="warning" onClick={() => openBindTagDialog(record.id, record.serverName)} icon={<IconTop />}>
            标签
          </Button>
          <Button size="small" type="secondary" onClick={() => refreshServerFunc(record.id)} icon={<IconRefresh />}>
            刷新
          </Button>
          <Button size="small" type="danger" onClick={() => deleteServerInlineFunc(record.id)} icon={<IconDelete />}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const playerColumns = [
    {
      title: '玩家名称',
      dataIndex: 'name',
      width: 200,
    },
  ];

  return (
    <div style={{ width: '100%' }}>
      {/* 搜索区域 */}
      <div
        style={{
          display: 'flex',
          gap: '16px',
          marginBottom: '20px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <Input
          value={searchText}
          onChange={setSearchText}
          placeholder="搜索服务器关键字..."
          size="large"
          prefix={<IconSearch />}
          showClear
          style={{ flex: '1 1 300px', minWidth: '300px', maxWidth: '500px' }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px', color: '#606266', whiteSpace: 'nowrap' }}>在线玩家数：</span>
          <InputNumber value={minPlayers} onChange={setMinPlayers as any} min={0} max={32} size="large" placeholder="最小" style={{ width: '120px' }} />
          <span style={{ fontSize: '16px', color: '#909399', fontWeight: 500 }}>-</span>
          <InputNumber value={maxPlayers} onChange={setMaxPlayers as any} min={0} max={32} size="large" placeholder="最大" style={{ width: '120px' }} />
        </div>

        <Checkbox
          checked={useFrontendSearch}
          onChange={(e) => setUseFrontendSearch(e.target.checked)}
          style={{
            padding: '8px 12px',
            border: '1px solid #e0e0e0',
            borderRadius: '6px',
            backgroundColor: useFrontendSearch ? '#f0f7ff' : 'white',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 500 }}>
            前端搜索
            <span style={{ fontSize: '12px', color: '#909399', marginLeft: '4px' }}>
              (在已有结果中搜索)
            </span>
          </span>
        </Checkbox>

        <Button theme="solid" type="primary" size="large" onClick={queryServerFuncV2} icon={<IconSearch />}>
          {useFrontendSearch ? '前端搜索' : '查询服务器'}
        </Button>

        <Button type="tertiary" size="large" onClick={resetFilters}>
          重置
        </Button>
      </div>

      {/* 玩家信息对话框 */}
      <Modal visible={playerDialogVisible} onCancel={() => setPlayerDialogVisible(false)} title="👥 玩家信息" width={800} footer={null}>
        <Table columns={playerColumns} dataSource={playersData} pagination={false} />
      </Modal>

      {/* 绑定标签对话框 */}
      <Modal
        visible={bindTagDialogVisible}
        onCancel={() => setBindTagDialogVisible(false)}
        title={`🏷️ 绑定标签 - ${currentServerName}`}
        width={600}
        onOk={saveTagBinding}
        okText="保存绑定"
      >
        <div style={{ minHeight: '200px' }}>
          <div
            style={{
              padding: '12px',
              background: '#e6f7ff',
              border: '1px solid #91d5ff',
              borderRadius: '4px',
              marginBottom: '20px',
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>提示</div>
            <div style={{ fontSize: '14px' }}>选择要绑定到此服务器的标签，可以多选</div>
          </div>

          {allTags.length === 0 ? (
            <Empty description="暂无可用标签，请先创建标签" />
          ) : (
            <CheckboxGroup value={selectedTags} onChange={(value) => setSelectedTags(value as number[])} direction="vertical">
              {allTags.map((tag) => (
                <Checkbox
                  key={tag.id}
                  value={tag.id}
                  style={{
                    width: '100%',
                    padding: '10px 20px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    marginBottom: '12px',
                  }}
                >
                  {tag.name}
                </Checkbox>
              ))}
            </CheckboxGroup>
          )}
        </div>
      </Modal>

      {/* 服务器列表表格 */}
      <div style={{ width: '100%' }}>
        <Table
          columns={columns}
          dataSource={statusDataExample}
          bordered
          pagination={false}
          scroll={{ x: 1400 }}
          style={{
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
          }}
        />
      </div>
    </div>
  );
};

export default TableView;

