import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_auth/agents/listings-management/create',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_auth/agents/listings-management/create"!</div>
}
