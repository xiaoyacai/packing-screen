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
    url: "/parking/parking_event/list",
    method: "get",
    params: query,
  });
}
//根据id查询告警工单详情
export function getAlarm_orderById(id) {
  return request({
    url: "/parking/parking_event/" + id,
    method: "get",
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
//根据id查看小区
export function getXiaoquById(id) {
  return request({
    url: "/parking/parking_xiaoqu/" + id,
    method: "get",
  });
}
//查询地磁设备
export function listGeomagnetic(query) {
  return request({
    url: "/parking/parking_geomagnetism/list",
    method: "get",
    params: query,
  });
}
//监控设备
export function listMonitor(query) {
  return request({
    url: "/parking/parking_monitor/list",
    method: "get",
    params: query,
  });
}
//查看监控详情
export function getMonitorById(id) {
  return request({
    url: "/parking/parking_monitor/" + id,
    method: "get",
  });
}
//车辆管理

export function listCar(query) {
  return request({
    url: "/parking/parking_car/list",
    method: "get",
    params: query,
  });
}
//车辆进出
export function listCarInout(query) {
  return request({
    url: "/parking/car_inout/list",
    method: "get",
    params: query,
  });
}
//停车管理
export function listParking_manage(query) {
  return request({
    url: "/parking/parking_session/list",
    method: "get",
    params: query,
  });
}

// APP 大屏 - 顶部卡片统计
export function getAppTopCards(params) {
  return request({
    url: "/parking/app/top-cards",
    method: "get",
    params,
  });
}

// APP 大屏 - 车位占用与紧张指数
export function getAppSpaceUsage(params) {
  return request({
    url: "/parking/app/space-usage",
    method: "get",
    params,
  });
}

// APP 大屏 - 停留时长分桶（近7天）
export function getAppDurationBuckets(params) {
  return request({
    url: "/parking/app/duration",
    method: "get",
    params,
  });
}

//工单情况

export function getAppWorkOrders(params) {
  return request({
    url: "/parking/app/work-orders",
    method: "get",
    params,
  });
}
// 用户列表（物业负责人）
export function listUsers(params) {
  return request({
    url: "/system/user/list",
    method: "get",
    params,
  });
}
// 新增小区
export function addCommunity(data) {
  return request({
    url: "/parking/parking_xiaoqu",
    method: "post",
    data,
  });
}
//车辆管理
export function listCars(params) {
  return request({
    url: "/parking/parking_car/list",
    method: "get",
    params,
  });
}
//修改小区
export function updateCommunity(data) {
  return request({
    url: "/parking/parking_xiaoqu",
    method: "put",
    data,
  });
}
