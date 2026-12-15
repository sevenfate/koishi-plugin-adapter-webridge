import { once } from 'node:events'
import type { App } from '@koishijs/core'
import server from '@koishijs/plugin-server'

/** Koishi 的 port: 0 会跳过监听。直接让实际 HTTP 服务绑定临时端口，避免先探测再绑定的竞争。 */
export async function listenLocal(app: App) {
  const host = '127.0.0.1'
  const serverFork = app.plugin(server, { host, port: 0 })
  const service = app.server
  const http = service._http
  http.listen(0, host)
  await once(http, 'listening')
  const address = http.address()
  if (!address || typeof address === 'string') throw new Error('未取得测试服务器的 TCP 地址')
  service.host = host
  service.port = address.port
  return { serverFork, port: address.port, origin: service.selfUrl, wsOrigin: `ws://${host}:${address.port}` }
}

/**
 * 协议文档 14.4 的「联系人摘要」。
 *
 * `friends` / `friends_all` / `groups_all` / `room_members` 的数组元素共用这套字段，
 * 所以用同一个工厂造数据，缺省值就是「一个没有任何备注的普通联系人」。
 */
export function contact(over: Record<string, any> = {}) {
  return {
    account_id: 'wxid_x',
    display_name: '',
    remark: '',
    alias: '',
    nick_name: '',
    avatar_url: '',
    sex: 0,
    province: '',
    city: '',
    signature: '',
    contact_found: true,
    ...over,
  }
}
