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

// 1-based position in the loan's repayment schedule
installmentNumber:Number,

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

// Pending -> Overdue (past its due date) -> Paid
status:{
type:String,
enum:["Pending","Overdue","Processing","Paid"],
default:"Pending",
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