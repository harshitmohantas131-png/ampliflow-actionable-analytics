import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

interface ErrorBoundaryProps {
  children: ReactNode
  fallbackTitle?: string
  fallbackMessage?: string
  fallbackActionLabel?: string
  onReset?: () => void
  className?: string
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Dashboard render error:', error, info)
  }

  private handleReset = () => {
    this.setState({ hasError: false })
    this.props.onReset?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className={this.props.className ?? 'mx-auto my-8 max-w-lg'}>
          <CardHeader>
            <div className="flex items-center gap-2 text-[var(--color-critical)]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <CardTitle>
                {this.props.fallbackTitle ?? 'Unable to render dashboard'}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-[var(--color-text-secondary)]">
              {this.props.fallbackMessage ??
                'An unexpected error occurred while rendering the analytics workspace.'}
            </p>
            <Button variant="outline" size="sm" onClick={this.handleReset}>
              {this.props.fallbackActionLabel ?? 'Try again'}
            </Button>
          </CardContent>
        </Card>
      )
    }

    return this.props.children
  }
}
