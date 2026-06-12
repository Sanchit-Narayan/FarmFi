import mongoose from "mongoose";

const schema =
new mongoose.Schema({

loanId:{
type:
mongoose.Schema.Types.ObjectId,
ref:"Loan"
},

farmerId:{
type:
mongoose.Schema.Types.ObjectId,
ref:"Farmer"
},

amount:{
type:Number,
required:true
},

dueDate:{
type:Date,
required:true
},

paidAt:Date,

paymentMethod:String,

transactionRef:String,

status:{
type:String,
index:true
},

receiptUrl:String

},
{
timestamps:true
});

export default
mongoose.model(
"Payment",
schema
);