import request from '@/utils/request'

// 查询停车场管理列表
export function listParking_lot(query) {
  return request({
    url: '/parking/parking_lot/list',
    method: 'get',
    params: query
  })
}

// 查询停车场管理详细
export function getParking_lot(id) {
  return request({
    url: '/parking/parking_lot/' + id,
    method: 'get'
  })
}

// 新增停车场管理
export function addParking_lot(data) {
  return request({
    url: '/parking/parking_lot',
    method: 'post',
    data: data
  })
}

// 修改停车场管理
export function updateParking_lot(data) {
  return request({
    url: '/parking/parking_lot',
    method: 'put',
    data: data
  })
}

// 删除停车场管理
export function delParking_lot(id) {
  return request({
    url: '/parking/parking_lot/' + id,
    method: 'delete'
  })
}
//查询片区
export function getPianquList() {
  return request({
    url: '/system/dept/list?parentId={parentId}',
    method: 'get'
  })
}