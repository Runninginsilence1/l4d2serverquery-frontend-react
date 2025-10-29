import axios from 'axios';
import { Toast } from '@douyinfe/semi-ui';

const baseURL = import.meta.env.VITE_API_URL || 'http://121.37.157.126:5000';

const myrequest = axios.create({
  baseURL,
  timeout: 10000,
});

// 响应拦截器
myrequest.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // 统一错误处理
    const message = error.response?.data?.detail || error.message || '请求失败';
    Toast.error(message);
    return Promise.reject(error);
  }
);

export default myrequest;

