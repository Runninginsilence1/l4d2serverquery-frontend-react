import React, { useState } from 'react';
import { Input, Button, Toast } from '@douyinfe/semi-ui';
import { IconPlus, IconLink } from '@douyinfe/semi-icons';
import myrequest from '@/utils/request';

const AddServerView: React.FC = () => {
  const [newAddress, setNewAddress] = useState('');

  const addServerFunc = () => {
    if (!newAddress.trim()) {
      Toast.warning('请输入服务器地址');
      return;
    }

    myrequest
      .post('/servers/add', {
        addr: newAddress,
        desc: '默认服务器描述',
      })
      .then(() => {
        Toast.success('添加成功!');
        setNewAddress('');
      })
      .catch((err) => {
        if (err.response?.data?.detail?.includes('重复') || err.response?.status === 409) {
          Toast.error('服务器信息重复!');
        } else {
          Toast.error('添加失败!');
        }
        console.error(err);
      });
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <Input
          value={newAddress}
          onChange={setNewAddress}
          size="large"
          placeholder="输入服务器地址 (例如: 192.168.1.1:27015)"
          showClear
          prefix={<IconLink />}
          style={{ flex: 3 }}
          onEnterPress={addServerFunc}
        />
        <Button
          size="large"
          theme="solid"
          type="primary"
          onClick={addServerFunc}
          icon={<IconPlus />}
          style={{ flexShrink: 0, minWidth: '140px' }}
        >
          添加服务器
        </Button>
      </div>
    </div>
  );
};

export default AddServerView;

