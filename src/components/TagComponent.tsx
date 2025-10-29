import React, { useState, useEffect } from 'react';
import { Input, Button, Table, Tag, Toast, Modal, Space } from '@douyinfe/semi-ui';
import { IconPlus, IconDelete } from '@douyinfe/semi-icons';
import myrequest from '@/utils/request';

interface TagData {
  id: number;
  name: string;
}

const TagComponent: React.FC = () => {
  const [tagList, setTagList] = useState<TagData[]>([]);
  const [newTagName, setNewTagName] = useState('');
  const [loading, setLoading] = useState(false);
  const [addLoading, setAddLoading] = useState(false);

  // 获取所有标签
  const getAllTags = () => {
    setLoading(true);
    myrequest
      .get('/tags')
      .then((res) => {
        setTagList(res.data);
      })
      .catch((err) => {
        Toast.error('获取标签列表失败');
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // 添加新标签
  const addTag = () => {
    if (!newTagName.trim()) {
      Toast.warning('请输入标签名称');
      return;
    }

    setAddLoading(true);
    myrequest
      .post('/tags', { name: newTagName.trim() })
      .then(() => {
        Toast.success('添加标签成功');
        setNewTagName('');
        getAllTags();
      })
      .catch((err) => {
        Toast.error('添加标签失败');
        console.error(err);
      })
      .finally(() => {
        setAddLoading(false);
      });
  };

  // 删除标签
  const deleteTag = (row: TagData) => {
    Modal.confirm({
      title: '删除确认',
      content: `确定要删除标签 "${row.name}" 吗？此操作不可恢复。`,
      okText: '确定删除',
      cancelText: '取消',
      okType: 'danger',
      onOk: () => {
        myrequest
          .delete(`/tags/${row.id}`)
          .then(() => {
            Toast.success('删除标签成功');
            getAllTags();
          })
          .catch((err) => {
            Toast.error('删除标签失败');
            console.error(err);
          });
      },
    });
  };

  useEffect(() => {
    getAllTags();
  }, []);

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '标签名称',
      dataIndex: 'name',
      render: (text: string) => <Tag size="large">{text}</Tag>,
    },
    {
      title: '标签ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '操作',
      dataIndex: 'action',
      width: 150,
      render: (_: any, record: TagData) => (
        <Button
          type="danger"
          size="small"
          icon={<IconDelete />}
          onClick={() => deleteTag(record)}
        >
          删除
        </Button>
      ),
    },
  ];

  return (
    <div style={{ width: '100%' }}>
      {/* 添加标签区域 */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
        <Input
          value={newTagName}
          onChange={setNewTagName}
          placeholder="请输入新标签名称"
          size="large"
          maxLength={20}
          showClear
          prefix={<IconPlus />}
          onEnterPress={addTag}
          style={{ flex: 1 }}
        />
        <Button
          theme="solid"
          type="primary"
          size="large"
          loading={addLoading}
          onClick={addTag}
          icon={<IconPlus />}
        >
          添加标签
        </Button>
      </div>

      {/* 标签列表 */}
      <Table
        columns={columns}
        dataSource={tagList}
        loading={loading}
        pagination={false}
        bordered
        empty={
          <div style={{ padding: '40px 0' }}>
            <div style={{ fontSize: '16px', color: '#999', marginBottom: '8px' }}>
              暂无标签，请先添加
            </div>
          </div>
        }
      />
    </div>
  );
};

export default TagComponent;

