import React, { useState, useEffect } from 'react';
import { Button, CheckboxGroup, Checkbox, Toast, Modal, Divider, Empty, Space } from '@douyinfe/semi-ui';
import { IconFilter, IconEdit, IconSetting, IconDelete, IconTop } from '@douyinfe/semi-icons';
import { useTagStore } from '@/stores/tagStore';
import myrequest from '@/utils/request';
import TagComponent from '@/components/TagComponent';

interface TagOption {
  label: string;
  value: number;
}

const TagView: React.FC = () => {
  const [tagOptions, setTagOptions] = useState<TagOption[]>([]);
  const [tagManagerVisible, setTagManagerVisible] = useState(false);
  const { selectedTags, updateSelectedTags } = useTagStore();

  // 获取所有标签
  const getAllTags = () => {
    myrequest
      .get('/tags')
      .then((res) => {
        const tagArray = res.data.map((item: any) => ({
          label: item.name,
          value: item.id,
        }));
        setTagOptions(tagArray);
      })
      .catch((err) => {
        Toast.error('获取标签失败');
        console.error(err);
      });
  };

  // 打开标签管理弹窗
  const openTagManager = () => {
    setTagManagerVisible(true);
  };

  // 关闭标签管理弹窗时刷新标签列表
  const handleTagManagerClose = () => {
    setTagManagerVisible(false);
    getAllTags();
  };

  // 清理无效服务器
  const deleteInvalidServer = () => {
    myrequest
      .get('/debug/cleanServers')
      .then(() => {
        Toast.success('清除成功');
      })
      .catch(() => {
        Toast.error('清除失败');
      });
  };

  // 服务器分类
  const groupByServerAndTag = () => {
    myrequest
      .get('/groupByTag')
      .then(() => {
        Toast.success('更新成功');
      })
      .catch(() => {
        Toast.error('更新失败');
      });
  };

  useEffect(() => {
    getAllTags();
  }, []);

  return (
    <div style={{ width: '100%' }}>
      {/* 标签筛选区域 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <IconFilter />
            标签筛选
          </h3>
          <Button
            theme="solid"
            type="primary"
            icon={<IconEdit />}
            onClick={openTagManager}
          >
            标签管理
          </Button>
        </div>

        {tagOptions.length === 0 ? (
          <Empty
            image={<IconFilter size="extra-large" />}
            description={
              <div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#606266', marginBottom: '8px' }}>
                  暂无可用标签
                </div>
                <div style={{ fontSize: '14px', color: '#909399', lineHeight: 1.6, maxWidth: '450px', margin: '0 auto' }}>
                  点击右上角"标签管理"按钮添加标签，或点击下方"服务器分类"按钮自动创建标签
                </div>
              </div>
            }
          />
        ) : (
          <CheckboxGroup
            value={selectedTags}
            onChange={(value) => updateSelectedTags(value as number[])}
            type="pureCard"
            direction="horizontal"
          >
            {tagOptions.map((option) => (
              <Checkbox key={option.value} value={option.value}>
                {option.label}
              </Checkbox>
            ))}
          </CheckboxGroup>
        )}
      </div>

      {/* 标签管理弹窗 */}
      <Modal
        visible={tagManagerVisible}
        onCancel={handleTagManagerClose}
        title="🏷️ 标签管理"
        width={800}
        footer={null}
        afterClose={handleTagManagerClose}
      >
        <TagComponent />
      </Modal>

      <Divider />

      {/* 管理操作区域 */}
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <IconTop />
          管理操作
        </h3>
        <Space spacing={12}>
          <Button
            theme="solid"
            type="primary"
            onClick={groupByServerAndTag}
            icon={<IconSetting />}
          >
            服务器分类
          </Button>
          <Button
            type="danger"
            onClick={deleteInvalidServer}
            icon={<IconDelete />}
          >
            清理无效服务器
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default TagView;

