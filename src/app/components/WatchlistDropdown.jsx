'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  IconButton,
} from '@chakra-ui/react'
import { Star, Bell, Settings, Check } from 'lucide-react'
import { useUser } from '@/contexts/UserContext'
import ManageListsModal from './ManageListsModal'
import { useRouter } from 'next/navigation'

const WatchlistDropdown = ({ isOpen, onClose, buttonRef, pairData, chainId }) => {
  const { 
    user, 
    addToWatchlist, 
    removeFromWatchlist, 
    isInWatchlist,
    watchlistLists,
    addPairToList,
    removePairFromList,
    isPairInList
  } = useUser()
  const [showManageLists, setShowManageLists] = useState(false)
  const dropdownRef = useRef(null)
  const router = useRouter()
  const alertCount = user?.alerts?.filter(a => a.status === 'active').length || 0
  const watchlistCount = user?.watchlist?.length || 0
  
  const inMainWatchlist = pairData ? isInWatchlist(pairData.pairAddress) : false

  // Debug



  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef?.current &&
        !buttonRef.current.contains(event.target)
      ) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose, buttonRef])

  return (
    <>
      {isOpen && (
        <Box
          ref={dropdownRef}
          position="absolute"
          top="calc(100% + 8px)"
          left={0}
          bg="#0a0a0a"
          border="2px solid"
          borderColor="#1a1a1a"
          borderRadius="8px"
          minW="260px"
          zIndex={1000}
          boxShadow="0 4px 12px rgba(0,0,0,0.8)"
        >
        <VStack spacing={0} align="stretch">
          {/* Main Watchlist */}
          <HStack
            px={4}
            py={3}
            cursor="pointer"
            _hover={{ bg: '#1a1a1a' }}
            borderBottom="1px solid"
            borderColor="#222"
            spacing={3}
            justify="space-between"
            onClick={async () => {
              if (pairData && chainId) {
                // Add/remove from watchlist when viewing a token
                if (inMainWatchlist) {
                  await removeFromWatchlist(pairData.pairAddress)
                } else {
                  await addToWatchlist({
                    chainId: chainId || 'sui',
                    pairAddress: pairData.pairAddress,
                    tokenSymbol: pairData.token?.symbol,
                    tokenName: pairData.token?.name,
                  })
                }
                // Don't close dropdown, let user see the change
              } else {
                // Navigate to watchlist page when not viewing a token
                router.push('/watchlist')
                onClose()
              }
            }}
          >
            <HStack spacing={3} flex={1}>
              <Star size={18} color="#888" fill={inMainWatchlist ? "#10b981" : "none"} />
              <Text fontSize="14px" color="white">
                Main Watchlist
              </Text>
            </HStack>
            <HStack spacing={2}>
              {watchlistCount > 0 && (
                <Box
                  bg="#222"
                  color="#888"
                  fontSize="11px"
                  fontWeight="600"
                  px={2}
                  py={0.5}
                  borderRadius="full"
                  minW="18px"
                  textAlign="center"
                >
                  {watchlistCount}
                </Box>
              )}
              {pairData && inMainWatchlist && (
                <Check size={16} color="#10b981" />
              )}
            </HStack>
          </HStack>

          {/* Custom Watchlist Lists */}
          {(watchlistLists || []).map((list) => {
            const isInThisList = pairData ? isPairInList(list.id, pairData.pairAddress) : false;
            return (
              <HStack
                key={list.id}
                px={4}
                py={3}
                cursor="pointer"
                _hover={{ bg: '#1a1a1a' }}
                borderBottom="1px solid"
                borderColor="#222"
                spacing={3}
                justify="space-between"
                onClick={async () => {
                  if (pairData && chainId) {
                    // Add/remove from this custom list
                    if (isInThisList) {
                      await removePairFromList(list.id, pairData.pairAddress)
                    } else {
                      await addPairToList(list.id, {
                        chainId: chainId || 'sui',
                        pairAddress: pairData.pairAddress,
                        tokenSymbol: pairData.token?.symbol,
                        tokenName: pairData.token?.name,
                      })
                    }
                  }
                }}
              >
                <HStack spacing={3} flex={1}>
                  <Star size={18} color={isInThisList ? "#fbbf24" : "#888"} fill={isInThisList ? "#fbbf24" : "none"} />
                  <Text fontSize="14px" color="white">
                    {list.name}
                  </Text>
                </HStack>
                <HStack spacing={2}>
                  {list.pairs && list.pairs.length > 0 && (
                    <Box
                      bg="#222"
                      color="#888"
                      fontSize="11px"
                      fontWeight="600"
                      px={2}
                      py={0.5}
                      borderRadius="full"
                      minW="18px"
                      textAlign="center"
                    >
                      {list.pairs.length}
                    </Box>
                  )}
                  {pairData && isInThisList && (
                    <Check size={16} color="#10b981" />
                  )}
                </HStack>
              </HStack>
            )
          })}

          {/* Manage Lists */}
          <HStack
            px={4}
            py={3}
            cursor="pointer"
            _hover={{ bg: '#1a1a1a' }}
            spacing={3}
            onClick={() => {
              setShowManageLists(true)
              onClose()
            }}
          >
            <Settings size={18} color="#888" />
            <Text fontSize="14px" color="white">
              Manage my lists
            </Text>
          </HStack>
        </VStack>
      </Box>
      )}

      <ManageListsModal
        isOpen={showManageLists}
        onClose={() => {
          setShowManageLists(false)
        }}
      />
    </>
  )
}

export default WatchlistDropdown
