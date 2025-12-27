import {
  ClerkProvider,
} from '@clerk/nextjs'
export default function Clerkprovider({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
   {children}
    </ClerkProvider>
  )
}