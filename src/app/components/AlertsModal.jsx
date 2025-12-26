'use client';

import { useUser } from '@/contexts/UserContext';
import { useSidebar } from '@/contexts/SidebarContext';
import { Box, VStack, HStack, Text, IconButton } from '@chakra-ui/react';
import { X, Trash2, Bell } from 'lucide-react';

export default function AlertsModal() {
  const { user, deleteAlert } = useUser();
  const { isAlertsModalOpen, setIsAlertsModalOpen } = useSidebar();

  const handleDelete = async (alertId) => {
    try {
      await deleteAlert(alertId);
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  if (!isAlertsModalOpen) return null;





  
  const activeAlerts = user?.alerts?.filter(a => {

    return a?.isActive === true;
  }) || [];
  



  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0,0,0,0.75)"
      backdropFilter="blur(4px)"
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
      onClick={() => setIsAlertsModalOpen(false)}
    >
      <Box
        bg="#0a0a0a"
        borderRadius="16px"
        width="700px"
        maxWidth="90vw"
        maxHeight="80vh"
        border="2px solid"
        borderColor="#1a1a1a"
        overflow="hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <HStack
          justify="space-between"
          p={6}
          borderBottom="2px solid"
          borderColor="#1a1a1a"
        >
          <HStack spacing={3}>
            <Text fontSize="xl" fontWeight="bold" color="white">
              My Alerts
            </Text>
            {activeAlerts.length > 0 && (
              <Box
                bg="#10b981"
                color="white"
                fontSize="xs"
                fontWeight="bold"
                px={2}
                py={0.5}
                borderRadius="full"
                minW="20px"
                textAlign="center"
              >
                {activeAlerts.length}
              </Box>
            )}
          </HStack>
          <Box
            as="button"
            onClick={() => setIsAlertsModalOpen(false)}
            p={2}
            borderRadius="lg"
            _hover={{ bg: '#151515' }}
            cursor="pointer"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <X size={24} color="white" strokeWidth={2.5} />
          </Box>
        </HStack>

        {/* Sort/Filter */}
        <HStack px={6} py={4} borderBottom="2px solid" borderColor="#1a1a1a">
          <Box
            px={4}
            py={2}
            bg="#151515"
            border="1px solid"
            borderColor="#222"
            borderRadius="lg"
            fontSize="sm"
            color="white"
            cursor="pointer"
            _hover={{ bg: '#1a1a1a' }}
          >
            <HStack spacing={2}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <Text>Recently created</Text>
            </HStack>
          </Box>
        </HStack>

        {/* Alerts List */}
        <Box overflowY="auto" maxHeight="calc(80vh - 160px)">
          {activeAlerts.length === 0 ? (
            <VStack spacing={4} py={16} color="gray.500">
              <Bell size={48} strokeWidth={1.5} opacity={0.5} />
              <Text fontSize="lg">No active alerts</Text>
              <Text fontSize="sm">Create alerts from token pages</Text>
            </VStack>
          ) : (
            <VStack spacing={0} align="stretch">
              {activeAlerts.map((alert) => (
                <Box 
                  key={alert.id} 
                  p={6}
                  borderBottom="1px solid"
                  borderColor="#1a1a1a"
                  _hover={{ bg: '#111' }}
                  transition="background 0.2s"
                >
                  <HStack align="flex-start" justify="space-between">
                    <VStack align="flex-start" spacing={3} flex={1}>
                      {/* Token Info */}
                      <HStack spacing={2}>
                        <Text color="white" fontWeight="semibold" fontSize="md">
                          {alert.tokenSymbol}
                        </Text>
                        <Text color="gray.500" fontSize="sm">
                          / {alert.chainId === 'solana' ? 'SOL' : alert.chainId.toUpperCase()}
                        </Text>
                      </HStack>

                      {/* Status Badge */}
                      <HStack spacing={2}>
                        <Box
                          px={2}
                          py={1}
                          bg="rgba(16, 185, 129, 0.1)"
                          color="#10b981"
                          fontSize="xs"
                          fontWeight="medium"
                          borderRadius="md"
                          display="inline-flex"
                          alignItems="center"
                          gap={1}
                        >
                          <Box w="6px" h="6px" bg="#10b981" borderRadius="full" />
                          ACTIVE
                        </Box>
                      </HStack>

                      {/* Alert Condition */}
                      <Text color="gray.300" fontSize="sm">
                        Alert me when price{' '}
                        <Text as="span" color="#10b981" fontWeight="medium">
                          {alert.type === 'price_above' && 'goes over'}
                          {alert.type === 'price_over' && 'goes over'}
                          {alert.type === 'price_below' && 'falls below'}
                          {alert.type === 'price_under' && 'falls below'}
                          {alert.type === 'price_up' && `increases by ${alert.condition?.value || alert.condition}%`}
                          {alert.type === 'price_change_up' && `increases by ${alert.condition?.value || alert.condition}%`}
                          {alert.type === 'price_down' && `decreases by ${alert.condition?.value || alert.condition}%`}
                          {alert.type === 'price_change_down' && `decreases by ${alert.condition?.value || alert.condition}%`}
                          {(alert.type === 'price_above' || alert.type === 'price_over' || alert.type === 'price_below' || alert.type === 'price_under') && 
                            ` $${alert.condition?.value || alert.condition}`
                          }
                        </Text>
                      </Text>

                      {/* Created Date */}
                      <Text color="gray.500" fontSize="xs">
                        Created {new Date(alert.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Text>
                    </VStack>

                    {/* Actions */}
                    <HStack spacing={2}>
                      <IconButton
                        icon={<X size={20} strokeWidth={1.5} />}
                        variant="ghost"
                        colorScheme="whiteAlpha"
                        size="sm"
                        color="gray.400"
                        _hover={{ bg: '#1a1a1a', color: 'white' }}
                        aria-label="Edit"
                      />
                      <IconButton
                        icon={<Trash2 size={20} strokeWidth={1.5} />}
                        onClick={() => handleDelete(alert.id)}
                        variant="ghost"
                        size="sm"
                        color="gray.400"
                        _hover={{ bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
                        aria-label="Delete"
                      />
                    </HStack>
                  </HStack>
                </Box>
              ))}
            </VStack>
          )}
        </Box>
      </Box>
    </Box>
  );
}
