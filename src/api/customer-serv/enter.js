import request from '@/utils/request'


// 住院方法
export function goZhuYuan(registerId) {
    return request({
      url: '/customer-serv/enter/goZhuYuan',
      method: 'get',
      params: {
        registerId:registerId
      }
    })
}