import request from '@/utils/request'

// 查询挂号列表
export function listRegister(query) {
  return request({
    url: '/reghos-serv/register/list',
    method: 'get',
    params: query
  })
}

// 查询挂号详细
export function getRegister(registerId) {
  return request({
    url: '/reghos-serv/register/' + registerId,
    method: 'get'
  })
}

// 新增挂号
export function addRegister(data) {
  return request({
    url: '/reghos-serv/register',
    method: 'post',
    data: data
  })
}

// 修改挂号
export function updateRegister(data) {
  return request({
    url: '/reghos-serv/register',
    method: 'put',
    data: data
  })
}

// 删除挂号
export function delRegister(registerId) {
  return request({
    url: '/reghos-serv/register/' + registerId,
    method: 'delete'
  })
}
