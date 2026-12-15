
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { vendorAccess } from '../utils/roles'
import {
  createProduct,
  deleteProduct,
  getOrders,
  getProducts,
  updateOrderStatus,
  updateProduct,
} from '../api/vendorApi'
import {
  decideVendorApplication,
  getAdminUsers,
  getAllVendors,
  getAdminProducts,
  getAdminOrders,
  getActivities,
  setAdminUserActive,
} from '../api/adminApi'
import { AppDataContext } from './appDataContext'
import { createWorkspaceRequestGuard, workspaceIdentity } from './workspaceRequestGuard.js'
import { createAdminResourceGuard } from './adminResourceGuard.js'

const initialState = {
  loading: true,
  error: null,
  products: [],
  orders: [],
  vendors: [],
  users: [],
  activities: [],
  sales: null,
  platform: null,
  adminResources: {
    vendors: { loading: false, error: null },
    users: { loading: false, error: null },
    products: { loading: false, error: null },
    orders: { loading: false, error: null },
    activities: { loading: false, error: null },
  },
}

const ADMIN_RESOURCE_LOADERS = {
  vendors: getAllVendors,
  users: getAdminUsers,
  products: getAdminProducts,
  orders: getAdminOrders,
  activities: getActivities,
}

export function AppDataProvider({ children }) {
  const { user } = useAuth()
  const [state, setState] = useState(initialState)
  const identity = workspaceIdentity(user)
  const identityRef = useRef(identity)
  const requestGuard = useRef(createWorkspaceRequestGuard())
  const adminResourceGuard = useRef(createAdminResourceGuard())
  const previousIdentity = useRef(identity)
  identityRef.current = identity

  const loadAdminResource = useCallback(async (name, requestIdentity = identityRef.current) => {
    const loader = ADMIN_RESOURCE_LOADERS[name]
    if (!loader) return
    const ticket = adminResourceGuard.current.begin(requestIdentity, name)
    const isCurrent = () => adminResourceGuard.current.isCurrent(ticket, identityRef.current)
    setState((previous) => ({
      ...previous,
      loading: false,
      adminResources: { ...previous.adminResources, [name]: { loading: true, error: null } },
    }))
    try {
      const data = await loader()
      if (!isCurrent()) return
      setState((previous) => ({
        ...previous,
        [name]: data,
        loading: false,
        adminResources: { ...previous.adminResources, [name]: { loading: false, error: null } },
      }))
    } catch (error) {
      if (!isCurrent()) return
      setState((previous) => ({
        ...previous,
        loading: false,
        adminResources: {
          ...previous.adminResources,
          [name]: { loading: false, error: error.message || `Could not load ${name}.` },
        },
      }))
    }
  }, [])

  const loadData = useCallback(async (showLoading = true) => {
    const requestIdentity = identity
    const ticket = requestGuard.current.begin(requestIdentity)
    const accountChanged = previousIdentity.current !== requestIdentity
    previousIdentity.current = requestIdentity

    if (accountChanged && user?.isLoggedIn) {
      setState({ ...initialState, loading: true, error: null })
    } else if (showLoading) {
      setState((previous) => ({ ...previous, loading: true, error: null }))
    }

    if (!user?.isLoggedIn) {
      setState({ ...initialState, loading: false })
      return
    }

    const setIfCurrent = (nextState) => {
      if (requestGuard.current.isCurrent(ticket, identityRef.current)) setState(nextState)
    }

    try {
      if (user.role === 'admin') {
        if (!requestGuard.current.isCurrent(ticket, identityRef.current)) return
        setState((previous) => ({
          ...previous,
          loading: false,
          error: null,
          adminResources: Object.fromEntries(Object.keys(ADMIN_RESOURCE_LOADERS).map((name) => [name, { loading: true, error: null }])),
        }))
        await Promise.all(Object.keys(ADMIN_RESOURCE_LOADERS).map((name) => loadAdminResource(name, requestIdentity)))
        return
      }

      if (user.role === 'vendor' && vendorAccess(user.approvalStatus) !== 'approved') {
        setIfCurrent({ ...initialState, loading: false })
        return
      }

      if (user.role === 'vendor') {
        const [products, orders] = await Promise.all([getProducts(), getOrders()])
        setIfCurrent({ ...initialState, loading: false, products, orders })
        return
      }

      setIfCurrent({ ...initialState, loading: false })
    } catch (error) {
      if (requestGuard.current.isCurrent(ticket, identityRef.current)) {
        setState((previous) => ({
          ...previous,
          loading: false,
          error: error.message || 'Something went wrong while loading your workspace.',
        }))
      }
    }
  }, [identity, loadAdminResource, user?.isLoggedIn, user?.role, user?.approvalStatus])

  useLayoutEffect(() => {
    loadData()
  }, [loadData])

  async function addProduct(input) {
    const account = identityRef.current
    const product = await createProduct(input)
    if (identityRef.current === account) setState((previous) => ({
      ...previous, products: [product, ...previous.products],
    }))
    return product
  }

  async function editProduct(id, input) {
    const account = identityRef.current
    const updated = await updateProduct(id, input)
    if (identityRef.current === account) setState((previous) => ({
      ...previous,
      products: previous.products.map((product) => product.id === id ? updated : product),
    }))
    return updated
  }

  async function removeProduct(id) {
    const account = identityRef.current
    await deleteProduct(id)
    if (identityRef.current === account) setState((previous) => ({
      ...previous,
      products: previous.products.filter((product) => product.id !== id),
    }))
  }

  async function changeOrderStatus(id, status) {
    const account = identityRef.current
    const updated = await updateOrderStatus(id, status)
    if (identityRef.current === account) setState((previous) => ({
      ...previous,
      orders: previous.orders.map((order) =>
        order.id === id ? updated : order,
      ),
    }))
    return updated
  }

  async function reviewVendor(id, decision, reason = null) {
    const account = identityRef.current
    await decideVendorApplication(id, decision, reason)
    if (identityRef.current !== account) return null

    let updatedVendor = null

    setState((previous) => {
      const existingVendor = previous.vendors.find((vendor) => vendor.id === id)

      if (!existingVendor) return previous

      updatedVendor = { ...existingVendor, status: decision }

      return {
        ...previous,
        vendors: previous.vendors.map((vendor) =>
          vendor.id === id ? updatedVendor : vendor,
        ),
      }
    })

    await Promise.all([loadAdminResource('vendors', account), loadAdminResource('activities', account)])
    return updatedVendor
  }

  async function setUserActive(id, active) {
    const account = identityRef.current
    await setAdminUserActive(id, active)
    if (identityRef.current !== account) return
    setState((previous) => ({
      ...previous,
      users: previous.users.map((user) => user.id === id ? { ...user, active } : user),
      adminResources: { ...previous.adminResources, users: { loading: false, error: null } },
    }))
    await loadAdminResource('activities', account)
  }

  const value = {
    ...state,
    reload: (resource) => resource ? loadAdminResource(resource) : loadData(false),
    addProduct,
    editProduct,
    removeProduct,
    changeOrderStatus,
    reviewVendor,
    setUserActive,
  }

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  )
}
