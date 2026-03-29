const cl=console.log;

const spinner=document.getElementById("spinner")
const todocontainer=document.getElementById("todocontainer")
const todoform=document.getElementById("todoform")
const titlecontrol=document.getElementById("title")
const completedcontrol=document.getElementById("completed")
const userIdcontrol=document.getElementById("userId")
const submitbtn=document.getElementById("submitbtn")
const updatebtn=document.getElementById("updatebtn")

let base_url= 'https://crud-post-90855-default-rtdb.firebaseio.com'
let todo_url=`${base_url}/todo.json`;

function snackBar(title, icon){
    Swal.fire({
        title : title,
        icon : icon,
        timer : 3000
    })
}

function tooglespinner(flag){
    if(flag){
   spinner.classList.remove('d-none')
    }else{
   spinner.classList.add('d-none')

    }
}

async function makeapicall(api_url, method_name, msgbody=null){
    tooglespinner(true)
    msgbody=msgbody ? JSON.stringify(msgbody) : null
    const config = {
        method:method_name,
        body:msgbody,
        headers:{
            'content-type':'application/json',
            'auth':'jwt token form localstorage'
        }
    }
    try {
      let res= await fetch(api_url, config)
      let data=res.json()
      if(!res.ok){
        let err=data.error || res.statusText || 'something went wrong';
        throw new Error(err)
      }
      return data
        
    } catch (error) {
        
    }finally{
         tooglespinner()
    }

}

let postArray=[]

function objtoArray(obj){
    for (const key in obj) {

      postArray.push({...obj[key], id:key})  
    }
}

async function fetchdata(){
  let data= await makeapicall(todo_url, 'GET')
  objtoArray(data)
  cl(data)
  createcard(postArray)
}

fetchdata()

function createcard(arr){
    let result=''
    for(let i=arr.length-1; i >=0; i--){
        result+=
        `
             <div class="col-md-4 mb-2" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h6> ${arr[i].title} </h6>
                    </div>
                    <div class="card-body">
                        <p>${arr[i].completed}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                     
                        <button onclick="editbtn(this)" class="btn btn-primary"
                        
                        ><i class="fa-solid fa-pen-to-square fa-2x"></i></button>
                        <button onclick="removebtn(this)" class="btn btn-danger">
                        <i class="fa-solid fa-trash fa-2x"></i>
                        </button>
                    </div>
                </div>
            </div>
        `
    }
    todocontainer.innerHTML=result

}

async function ontodosubmit(eve){
    cl(eve)
    eve.preventDefault()
    let todoobj={
        title:titlecontrol.value,
        completed:completedcontrol.value,
        userId:userIdcontrol.value,

    }
    // cl(todoobj)
   try {
        todoform.reset()
        let data=await makeapicall(todo_url, 'POST', todoobj)
        let col=document.createElement('div')
        col.className='col-md-4'
        col.id=data.name;
        col.innerHTML=
        `
         <div class="card h-100">
                    <div class="card-header">
                        <h6>${todoobj.title}</h6>
                    </div>
                    <div class="card-body">
                        <p>${todoobj.completed}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                         <button onclick="editbtn(this)" class="btn btn-primary"
                        
                        ><i class="fa-solid fa-pen-to-square fa-2x"></i></button>
                        <button onclick="removebtn(this)" class="btn btn-danger">
                        <i class="fa-solid fa-trash fa-2x"></i>
                        </button>
                    </div>
                </div>

        `
        todocontainer.prepend(col)
        snackBar(`The new Todo Item with Id ${col.id}, is added successfully !!!`, 'success')
   }
    catch (error) {
    cl(error)
   }
}

async function editbtn(ele){
  let edit_id=ele.closest('.col-md-4').id
  localStorage.setItem("edit_id", edit_id)
  let edit_url=`${base_url}/todo/${edit_id}.json`;
  cl(edit_url)
  

  try {
    let data=await makeapicall(edit_url, 'GET')
    titlecontrol.value=data.title,
    completedcontrol.value=data.completed,
    userIdcontrol.value=data.userId,
    updatebtn.classList.remove('d-none'),
    submitbtn.classList.add('d-none')
    snackBar(`ToDo Item with Id ${edit_id}, is patched successfully !!!`, 'success')
  }
   catch (error) {
    cl(error)
  }
}  

async function onupdatebtn(){
    let update_id=localStorage.getItem('edit_id')
    let update_url=`${base_url}/todo/${update_id}.json`
    let updateobj={
         title:titlecontrol.value,
        completed:completedcontrol.value,
        userId:userIdcontrol.value,
        id:update_id

    }

  try {
    let data= await  makeapicall(update_url, 'PATCH', updateobj)
     let col=document.getElementById(update_id)
     col.querySelector('.card-header h6').innerText=data.title,
     col.querySelector('.card-body p').innerText=data.completed,
     updatebtn.classList.add('d-none'),
     submitbtn.classList.remove('d-none'),
     todoform.reset()
    snackBar(`ToDo Item with Id ${update_id}, is updated successfully !!!`, 'success')
  }
   catch (error) {
      cl(error)
  }
}

async function removebtn(ele){
  let delet_id=ele.closest('.col-md-4').id;
  let delete_url=`${base_url}/todo/${delet_id}.json`
  
  try {
    let data=await makeapicall(delete_url, 'DELETE')
    
     Swal.fire({
  title: `Are you sure ${delet_id}`,
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
}).then((result) => {
 ele.closest('.col-md-4').remove()
  if (result.isConfirmed) Swal.fire({
    title: "Deleted!",
    text: "Your file has been deleted.",
    icon: "success"
  });
})

  } catch (error) {
    
  }
}

updatebtn.addEventListener("click", onupdatebtn)
todoform.addEventListener("submit", ontodosubmit)