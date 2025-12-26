'use client'

import { useState } from 'react'
import { Box, Text, VStack, HStack, IconButton, Button } from '@chakra-ui/react'
import { useUser } from '@/contexts/UserContext'
import { useAccount } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import { Trash2, Edit, ChevronDown } from 'lucide-react'

export default function AlertsPage() {
  const { user, loading, deleteAlert } = useUser()
  const { isConnected } = useAccount()
  const { openConnectModal } = useConnectModal()
  const [sortBy, setSortBy] = useState('recently_created')

  const getAlertTypeLabel = (type) => {
    switch (type) {
      case 'price_above': return 'goes over'
      case 'price_below': return 'goes under'
      case 'price_change_up': return 'goes up more than'
      case 'price_change_down': return 'goes down more than'
      default: return type
    }
  }

  const handleDeleteAlert = async (alertId) => {
    if (confirm('Are you sure you want to delete this alert?')) {
      await deleteAlert(alertId)
    }
  }

  if (!isConnected) {
    return (
      <Box
        ml={{ base: 0, md: '60px', lg: '220px' }}
        pt="60px"
        minH="100vh"
        bg="background"
        p={8}
      >
        <VStack spacing={4} align="center" justify="center" minH="60vh">
          <Text fontSize="2xl" fontWeight="700" color="white">
            My Alerts
          </Text>
          <Text fontSize="md" color="whiteAlpha.700">
            Please connect your wallet to view your alerts
          </Text>
          <Box
            as="button"
            onClick={openConnectModal}
            px={6}
            py={3}
            bg="green.400"
            color="white"
            borderRadius="lg"
            fontWeight="600"
            _hover={{ bg: 'green.500' }}
          >
            Connect Wallet
          </Box>
        </VStack>
      </Box>
    )
  }

  const activeAlerts = user?.alerts?.filter(a => a.status === 'active') || []

  return (
    <Box
      ml={{ base: 0, md: '60px', lg: '220px' }}
      pt="60px"
      minH="100vh"
      bg="background"
      p={6}
    >
      <VStack spacing={6} align="stretch" maxW="1200px" mx="auto">
        {/* Header */}
        <HStack justify="space-between" align="center">
          <Text fontSize="2xl" fontWeight="700" color="white">
            My Alerts
          </Text>
          <Button
            size="sm"
            bg="#151515"
            color="white"
            border="1.5px solid"
            borderColor="#222"
            _hover={{ bg: '#1a1a1a', borderColor: '#333' }}
            fontSize="14px"
            fontWeight="500"
            rightIcon={<ChevronDown size={16} />}
          >
            Recently created
          </Button>
        </HStack>

        {/* Alerts List */}
        {activeAlerts.length === 0 ? (
          <VStack spacing={4} align="center" justify="center" minH="50vh">
            <Text fontSize="md" color="whiteAlpha.700">
              No active alerts. Create price alerts to get notified!
            </Text>
          </VStack>
        ) : (
          <VStack spacing={3} align="stretch">
            {activeAlerts.map((alert) => (
              <Box
                key={alert._id}
                bg="#0a0a0a"
                border="1.5px solid"
                borderColor="#222"
                borderRadius="12px"
                p={5}
                _hover={{ borderColor: '#333', bg: '#111' }}
                transition="all 0.2s"
              >
                <VStack align="stretch" spacing={3}>
                  {/* Token Info */}
                  <HStack justify="space-between">
                    <VStack align="start" spacing={1}>
                      <HStack spacing={2}>
                        <Text fontSize="18px" fontWeight="700" color="white">
                          {alert.tokenSymbol}
                        </Text>
                        <Text fontSize="14px" color="#666">
                          / {alert.chainId?.toUpperCase() || 'SUI'}
                        </Text>
                      </HStack>
                      <HStack spacing={1}>
                        <Box w="8px" h="8px" bg="#10b981" borderRadius="full" />
                        <Text fontSize="11px" color="#10b981" fontWeight="700" textTransform="uppercase" letterSpacing="wider">
                          ACTIVE
                        </Text>
                      </HStack>
                    </VStack>
                    <HStack spacing={2}>
                      <IconButton
                        size="sm"
                        variant="ghost"
                        aria-label="Delete"
                        icon={<Trash2 size={18} />}
                        onClick={() => handleDeleteAlert(alert._id)}
                        color="#666"
                        _hover={{ color: '#ef4444', bg: '#1a1a1a' }}
                      />
                    </HStack>
                  </HStack>

                  {/* Alert Details */}
                  <Box>
                    <Text fontSize="15px" color="white" fontWeight="500" lineHeight="1.6">
                      Alert me when price{' '}
                      <Text as="span" color="#10b981" fontWeight="700">
                        {getAlertTypeLabel(alert.type)} ${alert.condition?.value}
                      </Text>
                    </Text>
                    {alert.note && (
                      <Text fontSize="13px" color="#666" mt={2}>
                        Note: {alert.note}
                      </Text>
                    )}
                  </Box>

                  {/* Metadata */}
                  <HStack spacing={4} pt={2} borderTop="1px solid" borderColor="#1a1a1a">
                    <Text fontSize="12px" color="#666">
                      Created {new Date(alert.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </Text>
                    <Text fontSize="12px" color="#666">
                      •
                    </Text>
                    <Text fontSize="12px" color="#666">
                      Notification: {alert.notificationMethod || 'Browser'}
                    </Text>
                  </HStack>
                </VStack>
              </Box>
            ))}
          </VStack>
        )}
      </VStack>
    </Box>
  )
}
