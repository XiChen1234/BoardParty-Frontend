import request from '@/utils/request'
import type {
  GroupListItem,
  GroupCreateRequest,
  GroupDetail,
  GroupEditRequest,
} from '@/types/groupType'

/**
 * POST /group/create
 * 创建新的小圈
 * @param data 小圈创建信息
 * @returns 小圈ID
 */
export function createGroup(data: GroupCreateRequest): Promise<number> {
  return request.post('/groups/create', data)
}

/**
 * GET /groups/me
 * 获取用户加入的小圈列表
 * @returns 用户加入的小圈列表
 */
export function getUserGroups(): Promise<GroupListItem[]> {
  return request.get('/groups/me')
}

/**
 * GET /groups/{id}
 * 获取小圈详情
 * @param id 小圈ID
 * @returns 小圈详情
 */
export function getGroupDetail(id: number): Promise<GroupDetail> {
  return request.get(`/groups/${id}`)
}

/**
 * POST /groups/edit
 * 编辑小圈
 * @param data 小圈编辑信息（包含id）
 * @returns 小圈详情
 */
export function editGroup(data: GroupEditRequest): Promise<GroupDetail> {
  return request.post(`/groups/edit`, data)
}
