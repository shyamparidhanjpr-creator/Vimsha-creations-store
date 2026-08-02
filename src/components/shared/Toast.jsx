import { useToast } from '../../hooks/useToast'

function Toast() {
  const { toast } = useToast()

  return (
    <div className={`toast ${toast.show ? 'show' : ''} ${toast.type}`}>
      <i className={`fas fa-${toast.type === 'success' ? 'check-circle' : 'exclamation-circle'}`}></i> {toast.message}
    </div>
  )
}

export default Toast
