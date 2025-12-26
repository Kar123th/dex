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
} from '@chakra-ui/react'
import { X, Pencil } from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

const ManageListsModal = ({ isOpen, onClose }) => {
  const { user, watchlistLists, createWatchlistList, deleteWatchlistList, renameWatchlistList } = useUser()
  const [newListName, setNewListName] = useState('')
  const [editingListId, setEditingListId] = useState(null)
  const [editingName, setEditingName] = useState('')

  if (!isOpen) return null

  const handleCreateList = async () => {
    if (!newListName.trim()) return
    
    const result = await createWatchlistList(newListName.trim())
    if (result) {
      setNewListName('')
    }
  }

  const handleDeleteList = async (listId) => {
    await deleteWatchlistList(listId)
  }

  const handleRenameList = async (listId) => {
    if (!editingName.trim()) return
    await renameWatchlistList(listId, editingName.trim())
    setEditingListId(null)
    setEditingName('')
  }

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000)
    if (seconds < 60) return 'updated less than a minute ago'
    if (seconds < 3600) return `updated ${Math.floor(seconds / 60)} minutes ago`
    if (seconds < 86400) return `updated ${Math.floor(seconds / 3600)} hours ago`
    return `updated ${Math.floor(seconds / 86400)} days ago`
  }

  // Combine main watchlist with custom lists
  const allLists = [
    {
      id: 'main',
      name: 'Main Watchlist',
      pairCount: user?.watchlist?.length || 0,
      updatedAt: user?.watchlist?.[0]?.addedAt || new Date(),
      isMain: true
    },
    ...(watchlistLists || []).map(list => ({
      ...list,
      pairCount: list.pairs?.length || 0,
      updatedAt: list.updatedAt || list.createdAt,
      isMain: false
    }))
  ]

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
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <Box
        bg="#0a0a0a"
        borderRadius="16px"
        width="600px"
        maxWidth="90vw"
        border="2px solid"
        borderColor="#1a1a1a"
        boxShadow="0 8px 32px rgba(0,0,0,0.8)"
      >
        {/* Header */}
        <HStack justify="space-between" px={6} py={4} borderBottom="1px solid" borderColor="#1a1a1a">
          <Text fontSize="18px" fontWeight="700" color="white" letterSpacing="wide">
            Manage My Lists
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
          {/* Create New List */}
          <HStack spacing={3} mb={4}>
            <Input
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="New List"
              bg="#151515"
              color="#ccc"
              border="1.5px solid"
              borderColor="#222"
              _hover={{ borderColor: '#333' }}
              _focus={{ borderColor: '#444', outline: 'none', bg: '#1a1a1a' }}
              _placeholder={{ color: '#555' }}
              fontSize="14px"
              h="44px"
              px={4}
            />
            <Button
              bg="#10b981"
              color="white"
              _hover={{ bg: '#059669' }}
              onClick={handleCreateList}
              isDisabled={!newListName.trim()}
              fontSize="14px"
              fontWeight="700"
              h="44px"
              px={6}
              leftIcon={<Text fontSize="18px" fontWeight="700">+</Text>}
            >
              Create list
            </Button>
          </HStack>

          {/* Lists */}
          <VStack spacing={2} align="stretch">
            {allLists.map((list) => (
              <Box
                key={list.id}
                bg="#111"
                border="1.5px solid"
                borderColor="#222"
                borderRadius="10px"
                p={4}
                _hover={{ borderColor: '#333', bg: '#151515' }}
                transition="all 0.2s"
              >
                <HStack spacing={3}>
                  <VStack align="start" spacing={0.5} flex={1}>
                    {editingListId === list.id ? (
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onBlur={() => handleRenameList(list.id)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') handleRenameList(list.id)
                          if (e.key === 'Escape') {
                            setEditingListId(null)
                            setEditingName('')
                          }
                        }}
                        autoFocus
                        size="sm"
                        bg="#151515"
                        color="white"
                        border="1px solid"
                        borderColor="#444"
                      />
                    ) : (
                      <Text fontSize="14px" color="white" fontWeight="500">
                        {list.name}
                      </Text>
                    )}
                    <Text fontSize="12px" color="#666">
                      {list.pairCount} pair{list.pairCount !== 1 ? 's' : ''}, {getTimeAgo(list.updatedAt)}
                    </Text>
                  </VStack>

                  {!list.isMain && (
                    <HStack spacing={1}>
                      <Box
                        as="button"
                        p={1.5}
                        borderRadius="md"
                        _hover={{ bg: '#222', color: '#10b981' }}
                        cursor="pointer"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        onClick={() => {
                          setEditingListId(list.id)
                          setEditingName(list.name)
                        }}
                      >
                        <Pencil size={16} color="white" />
                      </Box>
                      <Box
                        as="button"
                        p={1.5}
                        borderRadius="md"
                        _hover={{ bg: '#222', color: '#ef4444' }}
                        cursor="pointer"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        onClick={() => handleDeleteList(list.id)}
                      >
                        <X size={16} color="white" />
                      </Box>
                    </HStack>
                  )}
                </HStack>
              </Box>
            ))}
          </VStack>
        </Box>
      </Box>
    </Box>
  )
}

export default ManageListsModal
