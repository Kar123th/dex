'use client'

import { useState, useEffect } from 'react'
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Input,
  IconButton,
  Spinner,
} from '@chakra-ui/react'
import { X, Pencil, Trash2, Bell } from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

const CreateAlertModal = ({ isOpen, onClose, pairData, chainId }) => {
  const { user, createAlert, deleteAlert, updateAlert } = useUser()
  const [alertType, setAlertType] = useState('goes_over')
  const [targetValue, setTargetValue] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [existingAlerts, setExistingAlerts] = useState([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    if (isOpen && user?.alerts) {
      const pairAlerts = user.alerts.filter(
        (alert) => alert.pairAddress === pairData.pairAddress && alert.status === 'active'
      )
      setExistingAlerts(pairAlerts)
    }
  }, [isOpen, user, pairData])

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted')
    }
  }, [])

  if (!isOpen) return null

  const handleEnableNotifications = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      setNotificationsEnabled(permission === 'granted')
    }
  }

  const handleCreateAlert = async () => {
    if (!targetValue) return

    setLoading(true)
    try {
      const alert = {
        chainId: chainId || 'sui',
        pairAddress: pairData.pairAddress,
        tokenSymbol: pairData.token.symbol,
        type: alertType === 'goes_over' ? 'price_above' : alertType === 'goes_under' ? 'price_below' : alertType === 'goes_up_more_than' ? 'price_change_up' : 'price_change_down',
        condition: {
          operator: alertType === 'goes_over' || alertType === 'goes_up_more_than' ? '>' : '<',
          value: parseFloat(targetValue),
        },
        notificationMethod: 'browser',
        note: note || undefined,
      }

      await createAlert(alert)
      setTargetValue('')
      setNote('')
      setAlertType('goes_over')
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    } catch (error) {
      console.error('Failed to create alert:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAlert = async (alertId) => {
    try {
      await deleteAlert(alertId)
    } catch (error) {
      console.error('Failed to delete alert:', error)
    }
  }

  const getAlertTypeLabel = (type) => {
    switch (type) {
      case 'price_above': return 'goes over'
      case 'price_below': return 'goes under'
      case 'price_change_up': return 'goes up more than'
      case 'price_change_down': return 'goes down more than'
      default: return type
    }
  }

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
      onClick={onClose}
    >
      <Box
        bg="#0a0a0a"
        borderRadius="16px"
        p={0}
        width="550px"
        maxWidth="90vw"
        border="2px solid"
        borderColor="#1a1a1a"
        onClick={(e) => e.stopPropagation()}
        boxShadow="0 8px 32px rgba(0,0,0,0.8)"
      >
        {/* Header */}
        <HStack justify="space-between" px={6} py={4} borderBottom="1px solid" borderColor="#1a1a1a">
          <Text fontSize="18px" fontWeight="700" color="white" letterSpacing="wide">
            Manage Price Alerts
          </Text>
          <Box
            as="button"
            onClick={onClose}
            p={2}
            borderRadius="lg"
            _hover={{ bg: '#222', color: '#10b981' }}
            cursor="pointer"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <X size={24} color="white" strokeWidth={2.5} />
          </Box>
        </HStack>

        <Box px={6} py={5}>
          {/* Notification Permission Banner */}
          {!notificationsEnabled && (
            <Box
              bg="#111"
              border="1.5px solid"
              borderColor="#222"
              borderRadius="10px"
              p={4}
              mb={5}
            >
              <HStack spacing={3} mb={3} align="start">
                <Box mt={0.5}>
                  <Bell size={18} color="#888" />
                </Box>
                <Text fontSize="14px" color="#aaa" lineHeight="1.5">
                  To set price alerts please enable browser notifications for DEX Screener first:
                </Text>
              </HStack>
              <Button
                size="md"
                bg="#10b981"
                color="white"
                _hover={{ bg: '#059669' }}
                onClick={handleEnableNotifications}
                fontSize="14px"
                fontWeight="600"
                h="38px"
                px={5}
              >
                Enable Notifications
              </Button>
            </Box>
          )}

          {/* Create Alert Form */}
          <VStack spacing={4} align="stretch">
            <HStack spacing={3} align="center">
              <Text fontSize="15px" color="#888" whiteSpace="nowrap">
                Alert me when
              </Text>
              <Text fontSize="15px" color="white" fontWeight="600">
                Price in USD
              </Text>
            </HStack>

            <HStack spacing={3}>
              {/* Alert Type Dropdown */}
              <Box position="relative" flex="1">
                <Button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  bg="#151515"
                  color="white"
                  border="1.5px solid"
                  borderColor="#222"
                  _hover={{ borderColor: '#333', bg: '#1a1a1a' }}
                  fontSize="15px"
                  fontWeight="500"
                  h="44px"
                  w="100%"
                  justifyContent="space-between"
                  px={4}
                  rightIcon={
                    <Text color="#666" fontSize="12px">▼</Text>
                  }
                >
                  {alertType === 'goes_over' ? 'Goes over' : 
                   alertType === 'goes_under' ? 'Goes under' :
                   alertType === 'goes_up_more_than' ? 'Goes up more than' : 'Goes down more than'}
                </Button>
                
                {isDropdownOpen && (
                  <Box
                    position="absolute"
                    top="46px"
                    left={0}
                    right={0}
                    bg="#0a0a0a"
                    border="1.5px solid"
                    borderColor="#222"
                    borderRadius="8px"
                    zIndex={10}
                    overflow="hidden"
                    boxShadow="0 4px 12px rgba(0,0,0,0.9)"
                  >
                    {['goes_over', 'goes_under', 'goes_up_more_than', 'goes_down_more_than'].map((type) => (
                      <Box
                        key={type}
                        px={4}
                        py={3}
                        cursor="pointer"
                        bg={alertType === type ? '#1a1a1a' : 'transparent'}
                        _hover={{ bg: '#1a1a1a' }}
                        onClick={() => {
                          setAlertType(type)
                          setIsDropdownOpen(false)
                        }}
                      >
                        <Text fontSize="15px" color="white" fontWeight="500">
                          {type === 'goes_over' ? 'Goes over' :
                           type === 'goes_under' ? 'Goes under' :
                           type === 'goes_up_more_than' ? 'Goes up more than' : 'Goes down more than'}
                        </Text>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>

              {/* Price Input */}
              <HStack
                bg="#151515"
                border="1.5px solid"
                borderColor="#222"
                borderRadius="8px"
                px={4}
                h="44px"
                flex="1"
                _hover={{ borderColor: '#333' }}
              >
                <Text color="#666" fontSize="16px" fontWeight="600">$</Text>
                <Input
                  type="number"
                  step="any"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  placeholder={pairData.priceUsd || '0.00'}
                  bg="transparent"
                  color="white"
                  border="none"
                  p={0}
                  fontSize="15px"
                  fontWeight="500"
                  _focus={{ outline: 'none', boxShadow: 'none' }}
                  _placeholder={{ color: '#555' }}
                />
              </HStack>

              {/* Create Button */}
              <Button
                bg={showSuccess ? "#10b981" : "#10b981"}
                color="white"
                _hover={{ bg: '#059669', transform: 'translateY(-1px)' }}
                _active={{ transform: 'translateY(0)' }}
                onClick={handleCreateAlert}
                isLoading={loading}
                isDisabled={!targetValue || !notificationsEnabled}
                fontSize="14px"
                fontWeight="700"
                h="44px"
                px={6}
                leftIcon={showSuccess ? <Text fontSize="18px" fontWeight="700">✓</Text> : <Text fontSize="18px" fontWeight="700">+</Text>}
                transition="all 0.2s"
              >
                {showSuccess ? 'Created' : 'Create Alert'}
              </Button>
            </HStack>

            {/* Optional Note Input */}
            <Input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note to your alert (optional)"
              bg="#151515"
              color="#ccc"
              border="1.5px solid"
              borderColor="#222"
              _hover={{ borderColor: '#333' }}
              _focus={{ borderColor: '#444', outline: 'none', bg: '#1a1a1a' }}
              _placeholder={{ color: '#555' }}
              fontSize="14px"
              h="42px"
              px={4}
            />

            {/* Existing Alerts List */}
            {existingAlerts.length > 0 && (
              <VStack spacing={3} align="stretch" mt={2}>
                {existingAlerts.map((alert) => (
                  <Box
                    key={alert._id}
                    bg="#111"
                    border="1.5px solid"
                    borderColor="#222"
                    borderRadius="10px"
                    p={4}
                    _hover={{ borderColor: '#333', bg: '#151515' }}
                    transition="all 0.2s"
                  >
                    <HStack justify="space-between">
                      <VStack align="start" spacing={1} flex={1}>
                        <HStack spacing={2}>
                          <Box w="8px" h="8px" bg="#10b981" borderRadius="full" />
                          <Text fontSize="11px" color="#10b981" fontWeight="700" textTransform="uppercase" letterSpacing="wider">
                            ACTIVE
                          </Text>
                        </HStack>
                        <Text fontSize="14px" color="white" fontWeight="500" lineHeight="1.4">
                          Alert me when price <Text as="span" color="#10b981" fontWeight="600">{getAlertTypeLabel(alert.type)} ${alert.condition.value}</Text>
                        </Text>
                        <Text fontSize="12px" color="#666">
                          Created {new Date(alert.createdAt).toLocaleDateString()}
                        </Text>
                      </VStack>
                      <IconButton
                        size="sm"
                        variant="ghost"
                        aria-label="Delete"
                        icon={<Trash2 size={16} />}
                        onClick={() => handleDeleteAlert(alert._id)}
                        color="#666"
                        _hover={{ color: '#ef4444', bg: '#1a1a1a' }}
                      />
                    </HStack>
                  </Box>
                ))}
              </VStack>
            )}
          </VStack>
        </Box>
      </Box>
    </Box>
  )
}

export default CreateAlertModal
