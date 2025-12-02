import request from "@/utils/request";

// 查询停车场管理列表
export function listParking_lot(query) {
  return request({
    url: "/parking/parking_lot/list",
    method: "get",
    params: query,
  });
}

// 查询停车场管理详细
export function getParking_lot(id) {
  return request({
    url: "/parking/parking_lot/" + id,
    method: "get",
  });
}

// 新增停车场管理
export function addParking_lot(data) {
  return request({
    url: "/parking/parking_lot",
    method: "post",
    data: data,
  });
}

// 修改停车场管理
export function updateParking_lot(data) {
  return request({
    url: "/parking/parking_lot",
    method: "put",
    data: data,
  });
}

// 删除停车场管理
export function delParking_lot(id) {
  return request({
    url: "/parking/parking_lot/" + id,
    method: "delete",
  });
}
//查询片区
export function getPianquList(id) {
  return request({
    url: "/system/dept/deptList/" + id,
    method: "get",
  });
}
//查询停车场
export function getParking_lotList(id) {
  return request({
    url: "/parking/parking_real/lotList/" + id,
    method: "get",
  });
}
//导出
export function exportParking_lot() {
  return request({
    url: "/parking/parking_lot/export",
    method: "get",
  });
}
//查询车位
export function getParking_spaceList(id) {
  return request({
    url: "/parking/parking_space/" + id,
    method: "get",
  });
}
//车位列表
export function listParking_space(query) {
  return request({
    url: "/parking/parking_space/list",
    method: "get",
    params: query,
  });
}
//新增车位
export function addParking_space(data) {
  return request({
    url: "/parking/parking_space",
    method: "post",
    data: data,
  });
}
//修改车位
export function updateParking_space(data) {
  return request({
    url: "/parking/parking_space",
    method: "put",
    data: data,
  });
}
//删除车位
export function delParking_space(id) {
  return request({
    url: "/parking/parking_space/" + id,
    method: "delete",
  });
}

//查询告警工单
export function listAlarm_order(query) {
  return request({
    url: "parking/parking_event/list",
    method: "get",
    params: query,
  });
}
//查询小区
export function getXiaoquList(query) {
  return request({
    url: "/parking/parking_xiaoqu/list",
    method: "get",
    params: query,
  });
}
