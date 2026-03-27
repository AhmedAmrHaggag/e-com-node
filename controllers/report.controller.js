const Purchase = require('../models/purchase.model');

exports.getSalesReport = async (req,res) => {
    const {startDate,endDate}=req.query;
    const matchStage = {};
    if(startDate || endDate){
        matchStage.purchasedAt = {};
        if(startDate) matchStage.purchasedAt.
        $gte = new Date(startDate);

          if(endDate) matchStage.purchasedAt.
        $lte = new Date(endDate);
    }
    const summery = await Purchase.aggregate(
        [
            {$match:matchStage},
            {
                $lookup:{
                from:'users',
                localField:'user',
                foreignField:'_id',
                as:'user'
                }
            },
            {$unwind:'$user'},
            {
                 $lookup:{
                from:'products',
                localField:'product',
                foreignField:'_id',
                as:'product'
                }
            },
            {$unwind:'$product'},
            {
                $addFields:{
                    totalPrice:{$multiply:['$price','$quantity']}
                }
            },
            {
                $facet:{
                    overallStats:[
                        {
                            $group:{
                               _id:null,
                               totalSalesAmount :{$sum:'$totalPrice'},
                               totalQuantity:{$sum:'$quantity'},
                               totalOfPurchases:{$sum:1}
                            }
                        }
                    ],
                    topProducts:[
                        {
                            $group:{
                                _id:'$product._id',
                                name: {$first: '$product.name'},
                                revenue:{$sum:'$totalPrice'},
                                totalQuantity:{$sum:'$quantity'},
                                productIMG:{$first:'$product.imgURl'}
                            }
                        },
                        {$sort:{revenue:-1}},
                        {$limit:5}
                    ],
                   salesByUser:[
                    {
                        $group:{
                            _id:'$user._id',
                            name:{$first:'$user.name'},
                            email:{$first:'$user.email'},
                            totalSpent:{$sum:'$totalPrice'},
                            totalQuantity:{$sum:'$quantity'},
                            totalPurchases:{$sum:1}
                        }
                    },
                    {$sort:{totalSpent:-1}},
                    {$limit:5}
                   ],
                   monthlySales:[
                    {
                        $group:{
                            _id:{
                                year:{$year:'$purchasedAt'},
                                month:{$month:'$purchasedAt'},
                            },
                            totalRevenue:{$sum:'$totalPrice'},
                            totalQuantity:{$sum:'$quantity'},
                            totalPurchases:{$sum:1}
                        }
                    },
                    {$sort:{
                        '_id.year':1,
                        '_id.month':1
                    }}
                   ]
                }
            }


        ]
    );

    res.status(200).json({message:`sales report from:${startDate}to${endDate}`,data:summery});
};