'use client'

import { UIComponent } from '@/types/chat'
import { ChartComponent } from './chart-component'
import { TableComponent } from './table-component'
import { CardComponent } from './card-component'
import { ListComponent } from './list-component'

interface UIComponentRendererProps {
  component: UIComponent
}

export function UIComponentRenderer({ component }: UIComponentRendererProps) {
  switch (component.type) {
    case 'chart':
      return <ChartComponent component={component} />
    case 'table':
      return <TableComponent component={component} />
    case 'card':
      return <CardComponent component={component} />
    case 'list':
      return <ListComponent component={component} />
    default:
      return null
  }
}