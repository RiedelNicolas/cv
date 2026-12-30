import { Component, type ComponentChildren } from 'preact';

type Props = { children: ComponentChildren; onFail?: () => void };
type State = { failed: boolean };

export class PhoneErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail?.();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
