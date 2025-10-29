import React, { useState } from 'react';
import { Button, Modal, Space, Toast } from '@douyinfe/semi-ui';
import { IconSearch, IconTop } from '@douyinfe/semi-icons';
import myrequest from '@/utils/request';
import FindServerView from './FindServerView';

const TestView: React.FC = () => {
  const [open, setOpen] = useState(false);

  const testFunc = () => {
    Toast.success('请在控制台中查看');
    myrequest
      .get('/debug/test_api')
      .then(() => {
        console.log('成功分支');
      })
      .catch((error) => {
        console.log('失败分支');
        console.error(error.response?.data?.detail);
      });
  };

  const showModal = () => {
    setOpen(true);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <div style={{ width: '100%' }}>
      <Space spacing={12}>
        <Button type="warning" onClick={testFunc} icon={<IconTop />}>
          调试按钮
        </Button>
        <Button theme="solid" type="primary" onClick={showModal} icon={<IconSearch />}>
          自定义服务器浏览
        </Button>
      </Space>

      <Modal
        visible={open}
        onCancel={handleCancel}
        title="🔍 服务器浏览器"
        width="85%"
        footer={null}
        style={{ maxWidth: '1400px' }}
      >
        <div style={{ maxHeight: '70vh', overflowY: 'auto', padding: '10px 0' }}>
          <FindServerView />
        </div>
      </Modal>
    </div>
  );
};

export default TestView;

