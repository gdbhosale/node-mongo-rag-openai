const mongoose = require("mongoose");
const Customer = require("../models/Customer");

/**
 * Get Customer Object with Address and Order Data
 * 
 * @param {*} customerId 
 * @returns Detailed Customer Object
 */
async function getCustomerData(customerId) {

  const customerAgg = [
    { $match: { _id: new mongoose.Types.ObjectId(customerId) } },
    {
      $lookup: {
        from: "addresses",
        localField: "_id",
        foreignField: "customer",
        as: "addressesArr"
      }
    },
    {
      $lookup: {
        from: "orders",
        let: { customerId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$customer", "$$customerId"] } } },
          { $sort: { orderDate: -1 } }
        ],
        as: "ordersArr"
      }
    },
    // Unwind order items and lookup product
    {
      $addFields: {
        ordersArr: {
          $map: {
            input: "$ordersArr",
            as: "order",
            in: {
              $mergeObjects: [
                "$$order",
                {
                  items: {
                    $map: {
                      input: "$$order.items",
                      as: "item",
                      in: {
                        $mergeObjects: [
                          "$$item",
                          {
                            productInfo: {
                              $arrayElemAt: [
                                {
                                  $filter: {
                                    input: "$$ROOT.products",
                                    as: "prod",
                                    cond: { $eq: ["$$prod._id", "$$item.product"] }
                                  }
                                },
                                0
                              ]
                            }
                          }
                        ]
                      }
                    }
                  }
                }
              ]
            }
          }
        }
      }
    },
    // Later, we'll actually lookup products
    {
      $unwind: {
        path: "$ordersArr",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $unwind: {
        path: "$ordersArr.items",
        preserveNullAndEmptyArrays: true
      }
    },
    // Lookup product for each order item
    {
      $lookup: {
        from: "products",
        localField: "ordersArr.items.product",
        foreignField: "_id",
        as: "productItemArr"
      }
    },
    {
      $addFields: {
        "ordersArr.items.productInfo": { $arrayElemAt: ["$productItemArr", 0] }
      }
    },
    {
      $group: {
        _id: {
          c_id: "$_id",
          o_id: "$ordersArr._id"
        },
        doc: { $first: "$$ROOT" },
        item: { $first: "$ordersArr.items" }
      }
    },
    {
      $group: {
        _id: "$doc._id",
        doc: { $first: "$doc" },
        ordersFlat: {
          $push: {
            orderId: "$doc.ordersArr._id",
            order: "$doc.ordersArr",
            item: "$item"
          }
        }
      }
    },
    // Final project and restructure
    {
      $addFields: {
        addresses: {
          $arrayToObject: {
            $map: {
              input: "$doc.addressesArr",
              as: "addr",
              in: [
                { $toString: "$$addr._id" },
                "$$addr"
              ]
            }
          }
        }
      }
    },
    {
      $project: {
        _id: 1,
        firstName: 1,
        lastName: 1,
        email: 1,
        phone: 1,
        createdAt: 1,
        updatedAt: 1,
        addresses: 1,
        // Now, collect orders and cluster items
        orders: {
          $map: {
            input: {
              $setUnion: {
                $map: {
                  input: "$ordersFlat",
                  as: "of",
                  in: "$$of.order"
                }
              }
            },
            as: "order",
            in: {
              _id: "$$order._id",
              orderNumber: "$$order.orderNumber",
              customer: "$$order.customer",
              shippingAddress: "$$order.shippingAddress",
              billingAddress: "$$order.billingAddress",
              items: {
                $filter: {
                  input: "$ordersFlat",
                  as: "of",
                  cond: { $eq: ["$$of.orderId", "$$order._id"] }
                }
              },
              subtotal: "$$order.subtotal",
              tax: "$$order.tax",
              shipping: "$$order.shipping",
              total: "$$order.total",
              status: "$$order.status",
              orderDate: "$$order.orderDate",
              createdAt: "$$order.orderDate"
            }
          }
        }
      }
    },
    // Massage items to correct format: array of order item objects with productInfo
    {
      $addFields: {
        orders: {
          $map: {
            input: "$orders",
            as: "order",
            in: {
              $mergeObjects: [
                "$$order",
                {
                  items: {
                    $map: {
                      input: "$$order.items",
                      as: "itm",
                      in: "$$itm.item"
                    }
                  }
                }
              ]
            }
          }
        }
      }
    }
  ];

  try {
    const result = await Customer.aggregate(customerAgg);
    if (!result || !result[0]) {
      console.error("Customer not found");
      return null;
    };
    return result[0];
  } catch (err) {
    console.error("Error in getting Customer Context", err);
    return null;
  }
}

/**
 * Convert the customerContext object into a natural language summary for embedding
 * 
 * @param {*} ctx Customer JSON Object
 * @returns Customer Context in Natural Language Text
 */
function customerDataToContext(ctx) {
  if (!ctx) return "No customer context found.";

  let summary = `Customer: ${ctx.name || ""} (${ctx.email || ""})\n`;
  if (ctx.addressesArr && ctx.addressesArr.length) {
    summary += "Addresses:\n";
    ctx.addressesArr.forEach(addr => {
      summary += `- ${addr.street || ""}, ${addr.city || ""}, ${addr.state || ""}, ${addr.zip || ""}\n`;
    });
  }

  if (ctx.orders && ctx.orders.length) {
    summary += "Orders:\n";
    ctx.orders.forEach(order => {
      summary += `  - Order ID: ${order._id}, Date: ${order.orderDate}, Status: ${order.status}, Total: $${order.total}\n`;
      if (order.items && order.items.length) {
        summary += `    Items:\n`;
        order.items.forEach(item => {
          summary += `      • ${item.productInfo ? item.productInfo.name : ""} x${item.quantity || 1}`;
          if (item.price) summary += ` ($${item.price})`;
          summary += "\n";
        });
      }
    });
  }
  return summary;
}

module.exports = { getCustomerData, customerDataToContext };