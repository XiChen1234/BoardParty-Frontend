export interface MenuOption {
  id?: number
  icon: string
  label: string
  danger?: boolean
  action: () => Promise<void>
}
