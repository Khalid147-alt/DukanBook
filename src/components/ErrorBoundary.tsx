import { Component, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
}
interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error) {
    console.error('Page error:', error)
  }

  reset = () => this.setState({ hasError: false, message: '' })

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="mb-3 rounded-full bg-red-950/60 p-4">
            <AlertTriangle size={28} className="text-danger" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">
            Something went wrong
          </h3>
          <p className="mt-1 max-w-xs text-sm text-slate-500">
            {this.state.message}
          </p>
          <button
            onClick={this.reset}
            className="mt-4 rounded-xl bg-telecom-dark px-4 py-2 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
