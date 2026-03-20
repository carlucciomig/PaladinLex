export default function PaladinLogo({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M50 5L15 20V45C15 67.5 50 90 50 90C50 90 85 67.5 85 45V20L50 5Z"
        fill="#000000" stroke="#00CEC9" strokeWidth="2"/>
      <path d="M50 15L25 25V45C25 60 50 75 50 75C50 75 75 60 75 45V25L50 15Z"
        stroke="#00CEC9" strokeWidth="4" strokeLinecap="round"/>
      <path d="M50 30V60M35 45H65" stroke="#00CEC9" strokeWidth="4" strokeLinecap="round"/>
    </svg>
  )
}
